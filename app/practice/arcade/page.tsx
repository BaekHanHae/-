import { auth } from "@/auth";
import { redirect } from "next/navigation";
import RainGame from "@/components/game/RainGame";
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";

export default async function ArcadePage() {
    const session = await auth();
    if (!session?.user?.id) {
        redirect("/login");
    }

    // Fetch JLPT N5 words for the game
    const systemContent = await prisma.systemContent.findMany({
        where: { level: "N5", category: "WORD" },
        take: 20,
    });

    return (
        <div className="min-h-screen bg-slate-950 text-white p-8">
            <div className="max-w-6xl mx-auto">
                <div className="mb-8">
                    <Link href="/practice">
                        <Button variant="outline" className="mb-4">
                            <ArrowLeft className="w-4 h-4 mr-2" /> Back to Practice
                        </Button>
                    </Link>
                    <h1 className="text-4xl font-bold mb-2">🌧️ Rain Game</h1>
                    <p className="text-slate-400">Catch the falling words by typing their romaji!</p>
                </div>

                <RainGame userId={session.user.id} systemContent={systemContent} />
            </div>
        </div>
    );
}
