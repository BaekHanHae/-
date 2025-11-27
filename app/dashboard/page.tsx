import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Trophy, Target, Zap, Clock, Play } from "lucide-react";
import { UserLevel } from "@/components/dashboard/UserLevel";
import { ProgressChart } from "@/components/dashboard/ProgressChart";
import { LibrarySummary } from "@/components/dashboard/LibrarySummary";

async function getDashboardData(userId: string) {
    const sessions = await prisma.practiceSession.findMany({
        where: { userId },
        orderBy: { createdAt: "desc" },
        take: 10,
    });

    const totalSessions = await prisma.practiceSession.count({
        where: { userId },
    });

    // Fetch Library Stats
    const wordCount = await prisma.practiceContent.count({ where: { userId, type: 'WORD' } });
    const sentenceCount = await prisma.practiceContent.count({ where: { userId, type: 'SENTENCE' } });
    const articleCount = await prisma.practiceContent.count({ where: { userId, type: 'ARTICLE' } });

    if (sessions.length === 0) {
        return {
            sessions: [],
            stats: {
                avgWpm: 0,
                avgAccuracy: 0,
                totalTime: 0,
                totalSessions: 0,
            },
            libraryStats: { wordCount, sentenceCount, articleCount }
        };
    }

    const totalWpm = sessions.reduce((acc, s) => acc + s.wpm, 0);
    const totalAccuracy = sessions.reduce((acc, s) => acc + s.accuracy, 0);
    const totalTime = sessions.reduce((acc, s) => acc + s.duration, 0);

    return {
        sessions,
        stats: {
            avgWpm: Math.round(totalWpm / sessions.length),
            avgAccuracy: Math.round((totalAccuracy / sessions.length) * 10) / 10,
            totalTime: Math.round(totalTime / 60), // in minutes
            totalSessions,
        },
        libraryStats: { wordCount, sentenceCount, articleCount }
    };
}

export default async function DashboardPage() {
    const session = await auth();
    if (!session?.user?.id) {
        redirect("/login");
    }

    const { sessions, stats, libraryStats } = await getDashboardData(session.user.id);

    return (
        <div className="min-h-screen bg-slate-950 text-white p-8">
            <div className="max-w-6xl mx-auto">
                <header className="flex flex-col md:flex-row justify-between items-start md:items-center mb-12 gap-6">
                    <div>
                        <div className="flex items-center gap-4 mb-2">
                            <h1 className="text-3xl font-bold">Welcome back, {session.user.name}</h1>
                            <UserLevel wpm={stats.avgWpm} />
                        </div>
                        <p className="text-slate-400">Here is your typing progress overview.</p>
                    </div>
                    <Link href="/practice">
                        <Button size="lg" className="bg-indigo-600 hover:bg-indigo-500 shadow-lg shadow-indigo-500/25">
                            <Play className="w-4 h-4 mr-2" /> Start Practice
                        </Button>
                    </Link>
                </header>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
                    {/* Left Column: Stats & Library */}
                    <div className="lg:col-span-2 space-y-8">
                        {/* Stats Grid */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
                            <StatCard
                                icon={<Zap className="w-5 h-5 text-yellow-400" />}
                                label="Avg. Speed"
                                value={`${stats.avgWpm} WPM`}
                            />
                            <StatCard
                                icon={<Target className="w-5 h-5 text-red-400" />}
                                label="Accuracy"
                                value={`${stats.avgAccuracy}%`}
                            />
                            <StatCard
                                icon={<Clock className="w-5 h-5 text-blue-400" />}
                                label="Time"
                                value={`${stats.totalTime}m`}
                            />
                            <StatCard
                                icon={<Trophy className="w-5 h-5 text-purple-400" />}
                                label="Sessions"
                                value={stats.totalSessions.toString()}
                            />
                        </div>

                        {/* Progress Chart */}
                        <ProgressChart sessions={sessions} />
                    </div>

                    {/* Right Column: Library & Quick Actions */}
                    <div className="space-y-8">
                        <LibrarySummary stats={libraryStats} />

                        {/* Recent Activity List (Compact) */}
                        <div className="bg-slate-900/50 rounded-2xl border border-slate-800 overflow-hidden">
                            <div className="p-4 border-b border-slate-800 flex justify-between items-center">
                                <h3 className="font-bold text-white">Recent Sessions</h3>
                                <span className="text-xs text-slate-500">Last 10</span>
                            </div>
                            <div className="divide-y divide-slate-800 max-h-[400px] overflow-y-auto">
                                {sessions.length > 0 ? sessions.map((s) => (
                                    <div key={s.id} className="p-4 hover:bg-slate-800/30 transition-colors flex justify-between items-center">
                                        <div>
                                            <div className="text-sm font-medium text-white capitalize">{s.mode}</div>
                                            <div className="text-xs text-slate-500">{new Date(s.createdAt).toLocaleDateString()}</div>
                                        </div>
                                        <div className="text-right">
                                            <div className="text-sm font-mono text-indigo-400">{s.wpm} WPM</div>
                                            <div className="text-xs text-emerald-500">{s.accuracy}%</div>
                                        </div>
                                    </div>
                                )) : (
                                    <div className="p-8 text-center text-slate-500 text-sm">No activity yet</div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

function StatCard({ icon, label, value }: { icon: React.ReactNode, label: string, value: string }) {
    return (
        <div className="bg-slate-900/50 p-4 rounded-xl border border-slate-800 flex items-center gap-4">
            <div className="p-2 rounded-lg bg-slate-800/50">
                {icon}
            </div>
            <div>
                <div className="text-slate-400 text-xs font-medium uppercase tracking-wider">{label}</div>
                <div className="text-xl font-bold text-white">{value}</div>
            </div>
        </div>
    );
}
