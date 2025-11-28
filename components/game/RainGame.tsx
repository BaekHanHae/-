"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { TypingEngine } from "@/lib/typing-engine";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Heart, Trophy, RefreshCw } from "lucide-react";

interface FallingWord {
    id: string;
    text: string;
    reading: string;
    y: number; // Position from top (0-100%)
    speed: number; // Pixels per frame
    romaji: string[];
}

interface RainGameProps {
    userId?: string | null;
    systemContent?: any[];
}

export default function RainGame({ userId = null, systemContent = [] }: RainGameProps) {
    const [isPlaying, setIsPlaying] = useState(false);
    const [lives, setLives] = useState(3);
    const [score, setScore] = useState(0);
    const [fallingWords, setFallingWords] = useState<FallingWord[]>([]);
    const [currentInput, setCurrentInput] = useState("");
    const [targetWordId, setTargetWordId] = useState<string | null>(null);

    const gameLoopRef = useRef<number | null>(null);
    const inputRef = useRef<HTMLInputElement>(null);
    const engineRef = useRef<TypingEngine | null>(null);

    // Word pool
    const wordPool = systemContent.length > 0
        ? systemContent.map(w => ({
            text: w.content,
            reading: w.reading || w.content,
            romaji: [w.romaji || w.reading || w.content]
        }))
        : [
            { text: "猫", reading: "ねこ", romaji: ["neko"] },
            { text: "犬", reading: "いぬ", romaji: ["inu"] },
            { text: "本", reading: "ほん", romaji: ["hon"] },
            { text: "水", reading: "みず", romaji: ["mizu"] },
            { text: "食べる", reading: "たべる", romaji: ["taberu"] },
        ];

    // Generate new falling word
    const spawnWord = useCallback(() => {
        const word = wordPool[Math.floor(Math.random() * wordPool.length)];
        const newWord: FallingWord = {
            id: Math.random().toString(36),
            text: word.text,
            reading: word.reading,
            romaji: word.romaji,
            y: 0,
            speed: 0.5 + Math.random() * 0.5, // Random speed
        };
        setFallingWords(prev => [...prev, newWord]);
    }, [wordPool]);

    // Game Loop
    useEffect(() => {
        if (!isPlaying) return;

        const interval = setInterval(() => {
            setFallingWords(prev => {
                const updated = prev.map(word => ({
                    ...word,
                    y: word.y + word.speed,
                }));

                // Check for words that reached bottom
                const lost = updated.filter(w => w.y >= 100);
                if (lost.length > 0) {
                    setLives(l => {
                        const newLives = l - lost.length;
                        if (newLives <= 0) {
                            setIsPlaying(false);
                        }
                        return Math.max(0, newLives);
                    });
                }

                return updated.filter(w => w.y < 100);
            });
        }, 50);

        return () => clearInterval(interval);
    }, [isPlaying]);

    // Spawn words periodically
    useEffect(() => {
        if (!isPlaying) return;

        const spawnInterval = setInterval(() => {
            if (fallingWords.length < 5) {
                spawnWord();
            }
        }, 2000);

        return () => clearInterval(spawnInterval);
    }, [isPlaying, fallingWords.length, spawnWord]);

    // Start Game
    const startGame = () => {
        setIsPlaying(true);
        setLives(3);
        setScore(0);
        setFallingWords([]);
        setCurrentInput("");
        setTargetWordId(null);
        setTimeout(() => {
            spawnWord();
            inputRef.current?.focus();
        }, 100);
    };

    // Handle typing
    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (!isPlaying) return;

        const input = e.target.value.toLowerCase();
        setCurrentInput(input);

        // Check if input matches any falling word
        for (const word of fallingWords) {
            if (word.romaji.some(r => r.toLowerCase().startsWith(input))) {
                setTargetWordId(word.id);

                // Check if word is completed
                if (word.romaji.some(r => r.toLowerCase() === input)) {
                    setScore(prev => prev + 10);
                    setFallingWords(prev => prev.filter(w => w.id !== word.id));
                    setCurrentInput("");
                    setTargetWordId(null);
                    break;
                }
                break;
            }
        }
    };

    return (
        <div className="w-full max-w-4xl mx-auto p-6">
            <div className="bg-slate-900/80 backdrop-blur-xl rounded-3xl p-8 shadow-2xl border border-slate-800 relative overflow-hidden min-h-[600px]">
                {/* Header */}
                <div className="flex justify-between items-center mb-8">
                    <div className="flex items-center gap-3">
                        {[...Array(3)].map((_, i) => (
                            <Heart
                                key={i}
                                className={cn(
                                    "w-6 h-6 transition-all",
                                    i < lives ? "text-red-500 fill-red-500" : "text-slate-700"
                                )}
                            />
                        ))}
                    </div>
                    <div className="flex items-center gap-3 bg-slate-800/50 px-4 py-2 rounded-full border border-slate-700">
                        <Trophy className="w-5 h-5 text-yellow-400" />
                        <span className="text-xl font-bold text-white">{score}</span>
                    </div>
                </div>

                {/* Game Area */}
                {isPlaying ? (
                    <div className="relative h-[400px] border-2 border-dashed border-slate-700 rounded-2xl overflow-hidden">
                        <AnimatePresence>
                            {fallingWords.map(word => (
                                <motion.div
                                    key={word.id}
                                    className={cn(
                                        "absolute left-1/2 -translate-x-1/2 text-center px-4 py-2 rounded-xl transition-all",
                                        targetWordId === word.id
                                            ? "bg-indigo-600/50 border-2 border-indigo-400"
                                            : "bg-slate-800/50 border border-slate-700"
                                    )}
                                    style={{ top: `${word.y}%` }}
                                    initial={{ opacity: 0, scale: 0.8 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    exit={{ opacity: 0, scale: 0.5 }}
                                >
                                    <div className="text-3xl font-bold text-white mb-1">{word.text}</div>
                                    <div className="text-sm text-slate-400">{word.reading}</div>
                                </motion.div>
                            ))}
                        </AnimatePresence>
                    </div>
                ) : (
                    <div className="h-[400px] flex items-center justify-center text-slate-500">
                        <div className="text-center">
                            <h2 className="text-3xl font-bold mb-4 text-white">
                                {lives === 0 ? "Game Over!" : "Ready to Play?"}
                            </h2>
                            {lives === 0 && (
                                <p className="text-xl mb-4">Final Score: <span className="text-yellow-400 font-bold">{score}</span></p>
                            )}
                            <p className="text-slate-400 mb-6">Type the romaji to catch falling words!</p>
                        </div>
                    </div>
                )}

                {/* Input Area */}
                <div className="mt-8">
                    <input
                        ref={inputRef}
                        type="text"
                        value={currentInput}
                        onChange={handleInputChange}
                        disabled={!isPlaying}
                        placeholder="Type here..."
                        className="w-full bg-slate-800 border-2 border-slate-700 rounded-xl px-6 py-4 text-white text-2xl text-center focus:outline-none focus:border-indigo-500 disabled:opacity-50 font-mono"
                    />
                </div>

                {/* Start/Restart Overlay */}
                {!isPlaying && (
                    <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-md flex items-center justify-center z-20">
                        <div className="text-center p-8 rounded-2xl bg-slate-900 border border-slate-800 shadow-2xl max-w-sm w-full mx-4">
                            {lives === 0 && (
                                <div className="mb-8">
                                    <div className="text-6xl mb-4">🎮</div>
                                    <h3 className="text-2xl font-bold text-white mb-2">Game Over!</h3>
                                    <p className="text-slate-400">You scored <span className="text-white font-bold text-xl">{score}</span> points.</p>
                                </div>
                            )}
                            <Button
                                onClick={startGame}
                                size="lg"
                                className="w-full text-lg h-14 rounded-xl bg-indigo-600 hover:bg-indigo-500 shadow-lg shadow-indigo-500/25 transition-all hover:scale-[1.02]"
                            >
                                {lives === 0 ? (
                                    <>
                                        <RefreshCw className="mr-2 w-5 h-5" /> Play Again
                                    </>
                                ) : (
                                    "Start Game"
                                )}
                            </Button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
