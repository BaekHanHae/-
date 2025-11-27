"use client";

import { motion } from "framer-motion";

interface SessionData {
    id: string;
    wpm: number;
    createdAt: Date;
}

interface ProgressChartProps {
    sessions: SessionData[];
}

export function ProgressChart({ sessions }: ProgressChartProps) {
    // Reverse to show oldest to newest left to right
    const data = [...sessions].reverse();
    const maxWpm = Math.max(...data.map((s) => s.wpm), 60); // Minimum scale of 60

    if (data.length === 0) {
        return (
            <div className="h-64 flex items-center justify-center text-slate-500 bg-slate-900/30 rounded-xl border border-slate-800 border-dashed">
                No practice data yet
            </div>
        );
    }

    return (
        <div className="bg-slate-900/50 p-6 rounded-2xl border border-slate-800">
            <h3 className="text-lg font-bold text-white mb-6">Performance History</h3>
            <div className="h-48 flex items-end gap-2 md:gap-4">
                {data.map((session, i) => {
                    const heightPercentage = (session.wpm / maxWpm) * 100;
                    return (
                        <div key={session.id} className="flex-1 flex flex-col items-center gap-2 group">
                            <div className="w-full relative h-full flex items-end">
                                <motion.div
                                    initial={{ height: 0 }}
                                    animate={{ height: `${heightPercentage}%` }}
                                    transition={{ duration: 0.5, delay: i * 0.1 }}
                                    className="w-full bg-indigo-500/20 rounded-t-md relative group-hover:bg-indigo-500/40 transition-colors"
                                >
                                    <div className="absolute bottom-0 left-0 w-full bg-indigo-500 rounded-t-md" style={{ height: '4px' }} />

                                    {/* Tooltip */}
                                    <div className="absolute -top-10 left-1/2 -translate-x-1/2 bg-slate-800 text-white text-xs py-1 px-2 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none z-10 border border-slate-700">
                                        {session.wpm} WPM
                                    </div>
                                </motion.div>
                            </div>
                            <div className="text-xs text-slate-500 rotate-0 truncate w-full text-center">
                                {new Date(session.createdAt).toLocaleDateString(undefined, { month: 'numeric', day: 'numeric' })}
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
