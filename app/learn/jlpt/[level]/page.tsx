import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import TypingCanvas from "@/components/game/TypingCanvas";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";

export default async function JLPTLevelPage({ params }: { params: Promise<{ level: string }> }) {
    const resolvedParams = await params;
    const session = await auth();
    if (!session?.user?.id) {
        redirect("/login");
    }

    const levelUpper = resolvedParams.level.toUpperCase();

    // Fetch system content for this JLPT level
    const words = await prisma.systemContent.findMany({
        where: { level: levelUpper, category: "WORD" },
    });

    if (words.length === 0) {
        return (
            <div className="min-h-screen bg-slate-950 text-white p-8 flex items-center justify-center">
                <div className="text-center">
                    <h1 className="text-3xl font-bold mb-4">No Content Available</h1>
                    <p className="text-slate-400 mb-6">Content for {levelUpper} is not yet seeded.</p>
                    <Link href="/learn/jlpt">
                        <Button variant="outline">Back to Curriculum</Button>
                    </Link>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-slate-950 text-white p-8">
            <div className="max-w-6xl mx-auto">
                <div className="mb-8">
                    <Link href="/learn/jlpt">
                        <Button variant="outline" className="mb-4">
                            <ArrowLeft className="w-4 h-4 mr-2" /> Back to Curriculum
                        </Button>
                    </Link>
                    <h1 className="text-4xl font-bold mb-2">JLPT {levelUpper} Practice</h1>
                    <p className="text-slate-400">Practicing with {words.length} official JLPT {levelUpper} words.</p>
                </div>

                <TypingCanvas
                    mode="custom-words"
                    customWords={words}
                    userId={session.user.id}
                />
            </div>
        </div>
    );
}
