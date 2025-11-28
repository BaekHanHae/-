import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { BookOpen, GraduationCap, Star, Trophy } from "lucide-react";

const JLPT_LEVELS = [
    { level: "N5", color: "bg-green-600", icon: Star, description: "Beginner - Basic Words & Phrases" },
    { level: "N4", color: "bg-blue-600", icon: BookOpen, description: "Elementary - Daily Conversation" },
    { level: "N3", color: "bg-purple-600", icon: GraduationCap, description: "Intermediate - Everyday Topics" },
    { level: "N2", color: "bg-orange-600", icon: Trophy, description: "Advanced - Business & News" },
    { level: "N1", color: "bg-red-600", icon: Trophy, description: "Expert - Academic & Native" },
];

export default async function JLPTPage() {
    const session = await auth();
    if (!session?.user?.id) {
        redirect("/login");
    }

    // Get content count per level
    const levelStats = await Promise.all(
        JLPT_LEVELS.map(async ({ level }) => {
            const count = await prisma.systemContent.count({
                where: { level },
            });
            return { level, count };
        })
    );

    return (
        <div className="min-h-screen bg-slate-950 text-white p-8">
            <div className="max-w-6xl mx-auto">
                <header className="mb-12">
                    <h1 className="text-4xl font-bold mb-4">📚 JLPT Curriculum</h1>
                    <p className="text-slate-400 text-lg">
                        Practice typing with official JLPT vocabulary. Start from N5 and work your way up!
                    </p>
                </header>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {JLPT_LEVELS.map(({ level, color, icon: Icon, description }) => {
                        const stats = levelStats.find(s => s.level === level);
                        return (
                            <Link href={`/learn/jlpt/${level.toLowerCase()}`} key={level}>
                                <div className="group bg-slate-900/50 border border-slate-800 rounded-2xl p-6 hover:border-slate-600 transition-all hover:scale-105 cursor-pointer">
                                    <div className="flex items-center gap-4 mb-4">
                                        <div className={`${color} p-3 rounded-xl`}>
                                            <Icon className="w-6 h-6 text-white" />
                                        </div>
                                        <div>
                                            <h2 className="text-2xl font-bold">{level}</h2>
                                            <p className="text-xs text-slate-500">{stats?.count || 0} words</p>
                                        </div>
                                    </div>
                                    <p className="text-slate-400 text-sm">{description}</p>
                                    <Button className={`${color} hover:opacity-90 w-full mt-4`}>
                                        Start Learning
                                    </Button>
                                </div>
                            </Link>
                        );
                    })}
                </div>
            </div>
        </div>
    );
}
