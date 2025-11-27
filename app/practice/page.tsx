import TypingCanvas from "@/components/game/TypingCanvas";
import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { getUserContentCounts, getUserPracticeContent } from "@/app/lib/practice-helpers";
import ModeSelector from "@/components/practice/ModeSelector";

export default async function PracticePage() {
    const session = await auth();

    // Get user's custom content if logged in
    let contentCounts = { words: 0, sentences: 0, articles: 0 };
    let customWords: any[] = [];
    let customSentences: any[] = [];
    let customArticles: any[] = [];

    if (session?.user?.id) {
        contentCounts = await getUserContentCounts(session.user.id);

        // Pre-fetch all custom content for the client
        if (contentCounts.words > 0) {
            customWords = await getUserPracticeContent(session.user.id, 'WORD');
        }
        if (contentCounts.sentences > 0) {
            customSentences = await getUserPracticeContent(session.user.id, 'SENTENCE');
        }
        if (contentCounts.articles > 0) {
            customArticles = await getUserPracticeContent(session.user.id, 'ARTICLE');
        }
    }

    return (
        <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center relative overflow-hidden">
            {/* Background Gradients */}
            <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
                <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-indigo-500/20 rounded-full blur-[120px]" />
                <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-pink-500/20 rounded-full blur-[120px]" />
            </div>

            <div className="container mx-auto px-4 relative z-10">
                <div className="text-center mb-12">
                    <h1 className="text-4xl md:text-5xl font-bold text-white mb-4 tracking-tight">
                        Practice Mode
                    </h1>
                    <p className="text-slate-400 text-lg">
                        Sharpen your skills with random or custom vocabulary
                    </p>
                </div>

                <ModeSelector
                    contentCounts={contentCounts}
                    customWords={customWords}
                    customSentences={customSentences}
                    customArticles={customArticles}
                    isLoggedIn={!!session?.user}
                    userId={session?.user?.id || null}
                />
            </div>
        </div>
    );
}
