"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { SAMPLE_WORDS, JapaneseWord } from "@/lib/japanese";
import { TypingEngine, Token } from "@/lib/typing-engine";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Timer, Trophy, RefreshCw, Keyboard } from "lucide-react";

type PracticeMode = 'random-words' | 'random-sentences' | 'custom-words' | 'custom-sentences' | 'custom-articles';

interface TypingCanvasProps {
    mode?: PracticeMode;
    customWords?: any[];
    customSentences?: any[];
    customArticles?: any[];
    userId?: string | null;
}

export default function TypingCanvas({
    mode = 'random-words',
    customWords = [],
    customSentences = [],
    customArticles = [],
    userId = null
}: TypingCanvasProps) {
    const [isPlaying, setIsPlaying] = useState(false);
    const [currentWord, setCurrentWord] = useState<JapaneseWord | null>(null);
    const [engineState, setEngineState] = useState<{
        tokens: Token[];
        currentIndex: number;
        currentInput: string;
    } | null>(null);

    const [score, setScore] = useState(0);
    const [timeLeft, setTimeLeft] = useState(30);
    const [feedback, setFeedback] = useState<"neutral" | "correct" | "wrong">("neutral");

    // Session tracking
    const [totalChars, setTotalChars] = useState(0);
    const [correctChars, setCorrectChars] = useState(0);
    const [gameStartTime, setGameStartTime] = useState<number | null>(null);
    const [sessionSaved, setSessionSaved] = useState(false);

    // We use a ref to keep the engine instance stable across renders
    const engineRef = useRef<TypingEngine | null>(null);
    const inputRef = useRef<HTMLInputElement>(null);

    // Game Loop
    useEffect(() => {
        let interval: NodeJS.Timeout;
        if (isPlaying && timeLeft > 0) {
            interval = setInterval(() => {
                setTimeLeft((prev) => prev - 1);
            }, 1000);
        } else if (timeLeft === 0 && isPlaying) {
            setIsPlaying(false);
            // Save session when time runs out
            if (userId && !sessionSaved) {
                saveSession();
            }
        }
        return () => clearInterval(interval);
    }, [isPlaying, timeLeft, sessionSaved, userId]);

    // Save session to database
    const saveSession = async () => {
        if (!userId || !gameStartTime) return;

        const duration = Math.floor((Date.now() - gameStartTime) / 1000);
        const accuracy = totalChars > 0 ? Math.round((correctChars / totalChars) * 100) : 0;
        const wpm = Math.round((correctChars / 5) / (duration / 60)); // Standard WPM calculation

        try {
            const { savePracticeSession } = await import("@/app/lib/actions");
            const { updateUserProgress } = await import("@/app/lib/gamification-actions");

            const result = await savePracticeSession({
                userId,
                wpm,
                accuracy,
                duration,
                mode: mode
            });

            if (result.success) {
                setSessionSaved(true);
                console.log("Session saved successfully!");

                // Award XP for this session
                const xpResult = await updateUserProgress(wpm, accuracy, duration);
                if (xpResult.success) {
                    console.log(`Earned ${xpResult.earnedXP} XP! Level: ${xpResult.newLevel}, Streak: ${xpResult.newStreak}`);
                }
            }
        } catch (error) {
            console.error("Failed to save session:", error);
        }
    };

    // Initialize Game
    const startGame = () => {
        setIsPlaying(true);
        setScore(0);
        setTimeLeft(30);
        setTotalChars(0);
        setCorrectChars(0);
        setGameStartTime(Date.now());
        setSessionSaved(false);
        nextWord();
        setTimeout(() => inputRef.current?.focus(), 100);
    };

    const nextWord = useCallback(() => {
        let word: JapaneseWord;

        // Select word based on mode
        if (mode === 'custom-words' && customWords.length > 0) {
            const randomCustom = customWords[Math.floor(Math.random() * customWords.length)];
            word = {
                kanji: randomCustom.content,
                reading: randomCustom.reading || randomCustom.content,
                romaji: randomCustom.romaji || ''
            };
        } else if (mode === 'custom-sentences' && customSentences.length > 0) {
            const randomCustom = customSentences[Math.floor(Math.random() * customSentences.length)];
            word = {
                kanji: randomCustom.content,
                reading: randomCustom.reading || randomCustom.content,
                romaji: randomCustom.romaji || ''
            };
        } else if (mode === 'custom-articles' && customArticles.length > 0) {
            const randomCustom = customArticles[Math.floor(Math.random() * customArticles.length)];
            word = {
                kanji: randomCustom.content,
                reading: randomCustom.reading || randomCustom.content,
                romaji: randomCustom.romaji || ''
            };
        } else {
            // Default to random words from SAMPLE_WORDS
            word = SAMPLE_WORDS[Math.floor(Math.random() * SAMPLE_WORDS.length)];
        }

        setCurrentWord(word);

        // Initialize Engine
        const newEngine = new TypingEngine(word.reading);
        engineRef.current = newEngine;
        setEngineState(newEngine.getCurrentState());

        setFeedback("neutral");
    }, [mode, customWords, customSentences, customArticles]);

    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (!isPlaying || !engineRef.current) return;

        // Prevent default behavior for letters to handle them manually
        // But allow system keys (Tab, etc)
        if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
            e.preventDefault();

            const char = e.key.toLowerCase();
            const result = engineRef.current.handleInput(char);

            // Track stats
            setTotalChars(prev => prev + 1);

            if (result.accepted) {
                setCorrectChars(prev => prev + 1);
                setEngineState(engineRef.current.getCurrentState());
                setFeedback("neutral");

                if (result.completed) {
                    // Word finished!
                    setScore((prev) => prev + 1);
                    setTimeLeft((prev) => prev + 2);
                    setFeedback("correct");
                    setTimeout(nextWord, 100);
                }
            } else {
                setFeedback("wrong");
                // Shake effect or visual cue could be added here
                setTimeout(() => setFeedback("neutral"), 200);
            }
        } else if (e.key === 'Backspace') {
            // Optional: Handle backspace? 
            // Usually typing games don't allow backspace, you just keep typing.
            // But if we want to be nice, we could implement undo in the engine.
            // For now, ignore.
        }
    };

    // Construct the display string based on engine state
    const renderKanaDisplay = () => {
        if (!engineState) return null;

        return (
            <div className="flex justify-center flex-wrap gap-1">
                {engineState.tokens.map((token, index) => {
                    let status = "pending";
                    if (index < engineState.currentIndex) status = "completed";
                    else if (index === engineState.currentIndex) status = "current";

                    return (
                        <div key={index} className="flex flex-col items-center mx-1">
                            <span className={cn(
                                "text-2xl md:text-4xl font-bold transition-colors duration-200",
                                status === "completed" ? "text-slate-600" :
                                    status === "current" ? "text-white scale-110" : "text-slate-500"
                            )}>
                                {token.kana}
                            </span>
                            {/* Romaji Hint */}
                            <span className={cn(
                                "text-sm font-mono uppercase mt-1 transition-colors",
                                status === "completed" ? "text-slate-700" :
                                    status === "current" ? "text-indigo-400" : "text-slate-600 opacity-0"
                            )}>
                                {status === "current" && engineState.currentInput
                                    ? <span className="text-white">{engineState.currentInput}</span>
                                    : null
                                }
                                {status === "current"
                                    ? <span className="opacity-50">{token.romaji[0].substring(engineState.currentInput.length)}</span>
                                    : token.romaji[0]
                                }
                            </span>
                        </div>
                    );
                })}
            </div>
        );
    };

    return (
        <div className="w-full max-w-3xl mx-auto p-6">
            <div className="bg-slate-900/80 backdrop-blur-xl rounded-3xl p-8 shadow-2xl border border-slate-800 relative overflow-hidden">
                {/* Header Stats */}
                <div className="flex justify-between items-center mb-12">
                    <div className="flex items-center gap-3 bg-slate-800/50 px-4 py-2 rounded-full border border-slate-700">
                        <Trophy className="w-5 h-5 text-yellow-400" />
                        <span className="text-xl font-bold text-white">{score}</span>
                    </div>
                    <div className="flex items-center gap-3 bg-slate-800/50 px-4 py-2 rounded-full border border-slate-700">
                        <Timer className="w-5 h-5 text-blue-400" />
                        <span className={cn("text-xl font-bold font-mono", timeLeft <= 5 ? "text-red-400 animate-pulse" : "text-white")}>
                            {timeLeft}s
                        </span>
                    </div>
                </div>

                {/* Main Word Display */}
                <div className="text-center mb-16 min-h-[240px] flex flex-col justify-center items-center relative z-10">
                    <AnimatePresence mode="wait">
                        {currentWord ? (
                            <motion.div
                                key={currentWord.kanji}
                                initial={{ opacity: 0, scale: 0.9 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0, scale: 1.1 }}
                                className="space-y-8 w-full"
                            >
                                <h2 className="text-7xl md:text-8xl font-bold text-white font-jp tracking-wider drop-shadow-2xl">
                                    {currentWord.kanji}
                                </h2>

                                {/* Kana / Romaji Display */}
                                {renderKanaDisplay()}

                            </motion.div>
                        ) : (
                            <motion.div
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                className="text-slate-500 flex flex-col items-center"
                            >
                                <Keyboard className="w-16 h-16 mb-6 opacity-50" />
                                <h2 className="text-3xl font-bold mb-2 text-white">Ready to Type?</h2>
                                <p className="text-slate-400">Press Start to begin the challenge</p>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>

                {/* Input Area (Hidden but focused) */}
                <div className="relative max-w-md mx-auto opacity-0 absolute pointer-events-none">
                    <input
                        ref={inputRef}
                        type="text"
                        value=""
                        onKeyDown={handleKeyDown}
                        onChange={() => { }} // Handled by onKeyDown
                        disabled={!isPlaying}
                        autoFocus
                    />
                </div>

                {/* Start/Restart Overlay */}
                {!isPlaying && (
                    <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-md flex items-center justify-center z-20">
                        <div className="text-center p-8 rounded-2xl bg-slate-900 border border-slate-800 shadow-2xl max-w-sm w-full mx-4">
                            {timeLeft === 0 && (
                                <div className="mb-8">
                                    <div className="text-6xl mb-4">🎉</div>
                                    <h3 className="text-2xl font-bold text-white mb-2">Time's Up!</h3>
                                    <p className="text-slate-400">You typed <span className="text-white font-bold text-xl">{score}</span> words.</p>
                                </div>
                            )}
                            <Button
                                onClick={startGame}
                                size="lg"
                                className="w-full text-lg h-14 rounded-xl bg-indigo-600 hover:bg-indigo-500 shadow-lg shadow-indigo-500/25 transition-all hover:scale-[1.02]"
                            >
                                {timeLeft === 0 ? (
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

                {/* Feedback Flash */}
                <div className={cn(
                    "absolute inset-0 pointer-events-none transition-colors duration-300",
                    feedback === "wrong" ? "bg-red-500/10" : "bg-transparent"
                )} />
            </div>

            <div className="mt-8 text-center text-slate-500 text-sm">
                <p>Type the Romaji for the highlighted Kana.</p>
                <p className="mt-2 opacity-50">Supports multiple inputs (e.g., "shi" or "si")</p>
            </div>
        </div>
    );
}

