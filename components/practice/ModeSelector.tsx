"use client";

import React, { useState } from "react";
import TypingCanvas from "@/components/game/TypingCanvas";
import { Button } from "@/components/ui/button";
import { BookOpen, Sparkles, FileText, Library } from "lucide-react";
import Link from "next/link";

type PracticeMode = 'random-words' | 'random-sentences' | 'custom-words' | 'custom-sentences' | 'custom-articles';

interface ModeSelectorProps {
    contentCounts: {
        words: number;
        sentences: number;
        articles: number;
    };
    customWords: any[];
    customSentences: any[];
    customArticles: any[];
    isLoggedIn: boolean;
    userId?: string | null;
}

export default function ModeSelector({
    contentCounts,
    customWords,
    customSentences,
    customArticles,
    isLoggedIn,
    userId = null
}: ModeSelectorProps) {
    const [selectedMode, setSelectedMode] = useState<PracticeMode | null>(null);

    if (selectedMode) {
        return (
            <div>
                <Button
                    onClick={() => setSelectedMode(null)}
                    variant="ghost"
                    className="mb-4 text-slate-400 hover:text-white"
                >
                    ← Change Mode
                </Button>
                <TypingCanvas
                    mode={selectedMode}
                    customWords={customWords}
                    customSentences={customSentences}
                    customArticles={customArticles}
                    userId={userId}
                />
            </div>
        );
    }

    return (
        <div className="max-w-4xl mx-auto">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Random Words */}
                <ModeCard
                    title="Random Words"
                    description="Practice with random Japanese vocabulary"
                    icon={<Sparkles className="w-6 h-6" />}
                    onClick={() => setSelectedMode('random-words')}
                    color="indigo"
                />

                {/* Random Sentences */}
                <ModeCard
                    title="Random Sentences"
                    description="Practice with random Japanese sentences"
                    icon={<FileText className="w-6 h-6" />}
                    onClick={() => setSelectedMode('random-sentences')}
                    color="pink"
                />

                {/* Custom Words */}
                {isLoggedIn && (
                    <ModeCard
                        title="My Words"
                        description={`${contentCounts.words} custom words`}
                        icon={<BookOpen className="w-6 h-6" />}
                        onClick={() => setSelectedMode('custom-words')}
                        color="emerald"
                        disabled={contentCounts.words === 0}
                        badge={contentCounts.words}
                    />
                )}

                {/* Custom Sentences */}
                {isLoggedIn && (
                    <ModeCard
                        title="My Sentences"
                        description={`${contentCounts.sentences} custom sentences`}
                        icon={<FileText className="w-6 h-6" />}
                        onClick={() => setSelectedMode('custom-sentences')}
                        color="amber"
                        disabled={contentCounts.sentences === 0}
                        badge={contentCounts.sentences}
                    />
                )}

                {/* Custom Articles */}
                {isLoggedIn && (
                    <ModeCard
                        title="My Articles"
                        description={`${contentCounts.articles} custom articles`}
                        icon={<Library className="w-6 h-6" />}
                        onClick={() => setSelectedMode('custom-articles')}
                        color="violet"
                        disabled={contentCounts.articles === 0}
                        badge={contentCounts.articles}
                    />
                )}

                {/* Empty state for logged-out users */}
                {!isLoggedIn && (
                    <div className="md:col-span-2 bg-slate-900/50 border border-slate-800 rounded-xl p-6 text-center">
                        <Library className="w-8 h-8 text-slate-500 mx-auto mb-3" />
                        <h3 className="text-white font-medium mb-2">Want to practice with your own content?</h3>
                        <p className="text-slate-400 text-sm mb-4">Sign in to create custom practice words, sentences, and articles</p>
                        <Link href="/login">
                            <Button className="bg-indigo-600 hover:bg-indigo-500">
                                Sign In
                            </Button>
                        </Link>
                    </div>
                )}
            </div>
        </div>
    );
}

function ModeCard({
    title,
    description,
    icon,
    onClick,
    color = 'indigo',
    disabled = false,
    badge
}: {
    title: string;
    description: string;
    icon: React.ReactNode;
    onClick: () => void;
    color?: 'indigo' | 'pink' | 'emerald' | 'amber' | 'violet';
    disabled?: boolean;
    badge?: number;
}) {
    const colorClasses = {
        indigo: 'bg-indigo-500/10 text-indigo-400 hover:bg-indigo-500/20 border-indigo-500/20',
        pink: 'bg-pink-500/10 text-pink-400 hover:bg-pink-500/20 border-pink-500/20',
        emerald: 'bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20 border-emerald-500/20',
        amber: 'bg-amber-500/10 text-amber-400 hover:bg-amber-500/20 border-amber-500/20',
        violet: 'bg-violet-500/10 text-violet-400 hover:bg-violet-500/20 border-violet-500/20',
    };

    return (
        <button
            onClick={onClick}
            disabled={disabled}
            className={`
                group relative p-6 rounded-xl border transition-all
                ${disabled
                    ? 'bg-slate-900/30 border-slate-800 text-slate-600 cursor-not-allowed'
                    : `${colorClasses[color]} cursor-pointer transform hover:scale-105`
                }
            `}
        >
            <div className="flex items-start gap-4">
                <div className={`p-3 rounded-lg ${disabled ? 'bg-slate-800/50' : 'bg-slate-800'}`}>
                    {icon}
                </div>
                <div className="flex-1 text-left">
                    <h3 className={`font-bold text-lg mb-1 ${disabled ? 'text-slate-600' : 'text-white'}`}>
                        {title}
                    </h3>
                    <p className={`text-sm ${disabled ? 'text-slate-700' : 'text-slate-400'}`}>
                        {description}
                    </p>
                </div>
                {badge !== undefined && badge > 0 && (
                    <div className="absolute top-4 right-4 bg-indigo-600 text-white text-xs font-bold rounded-full w-6 h-6 flex items-center justify-center">
                        {badge}
                    </div>
                )}
            </div>

            {disabled && (
                <div className="mt-4 pt-4 border-t border-slate-800">
                    <Link href="/dashboard/library/add">
                        <span className="text-xs text-indigo-400 hover:text-indigo-300">
                            → Add content to your library
                        </span>
                    </Link>
                </div>
            )}
        </button>
    );
}
