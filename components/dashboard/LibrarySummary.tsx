import { Book, FileText, Type } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";

interface LibraryStats {
    wordCount: number;
    sentenceCount: number;
    articleCount: number;
}

export function LibrarySummary({ stats }: { stats: LibraryStats }) {
    return (
        <div className="bg-gradient-to-br from-slate-900 to-slate-900/50 p-6 rounded-2xl border border-slate-800 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/10 rounded-full blur-3xl -mr-16 -mt-16 pointer-events-none" />

            <div className="flex justify-between items-start mb-6 relative z-10">
                <div>
                    <h3 className="text-lg font-bold text-white mb-1">My Library</h3>
                    <p className="text-sm text-slate-400">Manage your custom practice content</p>
                </div>
                <Link href="/dashboard/library">
                    <Button variant="outline" size="sm" className="border-slate-700 hover:bg-slate-800 text-xs">
                        Manage
                    </Button>
                </Link>
            </div>

            <div className="grid grid-cols-3 gap-4 relative z-10">
                <div className="bg-slate-950/50 p-3 rounded-xl border border-slate-800/50 text-center">
                    <Type className="w-5 h-5 text-emerald-400 mx-auto mb-2" />
                    <div className="text-2xl font-bold text-white">{stats.wordCount}</div>
                    <div className="text-xs text-slate-500">Words</div>
                </div>
                <div className="bg-slate-950/50 p-3 rounded-xl border border-slate-800/50 text-center">
                    <FileText className="w-5 h-5 text-blue-400 mx-auto mb-2" />
                    <div className="text-2xl font-bold text-white">{stats.sentenceCount}</div>
                    <div className="text-xs text-slate-500">Sentences</div>
                </div>
                <div className="bg-slate-950/50 p-3 rounded-xl border border-slate-800/50 text-center">
                    <Book className="w-5 h-5 text-purple-400 mx-auto mb-2" />
                    <div className="text-2xl font-bold text-white">{stats.articleCount}</div>
                    <div className="text-xs text-slate-500">Articles</div>
                </div>
            </div>
        </div>
    );
}
