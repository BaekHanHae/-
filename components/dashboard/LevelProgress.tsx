"use client";

import { motion } from "framer-motion";

interface LevelProgressProps {
    level: number;
    currentXP: number;
    nextLevelXP: number;
    progress: number; // 0-100
}

export function LevelProgress({ level, currentXP, nextLevelXP, progress }: LevelProgressProps) {
    return (
        <div className="w-full space-y-2">
            <div className="flex justify-between items-end">
                <div className="flex items-baseline gap-2">
                    <span className="text-sm text-muted-foreground">Level</span>
                    <span className="text-3xl font-bold text-primary">{level}</span>
                </div>
                <div className="text-xs text-muted-foreground">
                    {currentXP.toLocaleString()} / {nextLevelXP.toLocaleString()} XP
                </div>
            </div>

            <div className="h-3 w-full bg-secondary rounded-full overflow-hidden relative">
                <motion.div
                    className="h-full bg-gradient-to-r from-blue-500 to-purple-500"
                    initial={{ width: 0 }}
                    animate={{ width: `${progress}%` }}
                    transition={{ duration: 1, ease: "easeOut" }}
                />

                {/* Shine effect */}
                <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full animate-[shimmer_2s_infinite]" />
            </div>
        </div>
    );
}
