"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input"; // Assuming you have this or will use standard input
import { Textarea } from "@/components/ui/textarea"; // Assuming you have this or will use standard textarea
import { addContent } from "@/app/lib/library-actions";
import Link from "next/link";
import { ArrowLeft, Save, Type, FileText, Book } from "lucide-react";
import { cn } from "@/lib/utils";

export default function AddContentPage() {
    const [type, setType] = useState<"WORD" | "SENTENCE" | "ARTICLE">("WORD");

    return (
        <div className="min-h-screen bg-slate-950 text-white p-8">
            <div className="max-w-2xl mx-auto">
                <header className="flex items-center gap-4 mb-8">
                    <Link href="/dashboard/library">
                        <Button variant="ghost" size="icon" className="text-slate-400 hover:text-white hover:bg-slate-800">
                            <ArrowLeft className="w-5 h-5" />
                        </Button>
                    </Link>
                    <h1 className="text-2xl font-bold">Add New Content</h1>
                </header>

                <form action={addContent} className="space-y-8">
                    {/* Type Selection */}
                    <div className="grid grid-cols-3 gap-4">
                        <TypeOption
                            id="WORD"
                            label="Word"
                            icon={<Type className="w-5 h-5" />}
                            selected={type === "WORD"}
                            onClick={() => setType("WORD")}
                        />
                        <TypeOption
                            id="SENTENCE"
                            label="Sentence"
                            icon={<FileText className="w-5 h-5" />}
                            selected={type === "SENTENCE"}
                            onClick={() => setType("SENTENCE")}
                        />
                        <TypeOption
                            id="ARTICLE"
                            label="Article"
                            icon={<Book className="w-5 h-5" />}
                            selected={type === "ARTICLE"}
                            onClick={() => setType("ARTICLE")}
                        />
                        <input type="hidden" name="type" value={type} />
                    </div>

                    <div className="bg-slate-900/50 p-6 rounded-2xl border border-slate-800 space-y-6">
                        {type === "ARTICLE" && (
                            <div className="space-y-2">
                                <label className="text-sm font-medium text-slate-300">Title</label>
                                <input
                                    name="title"
                                    required
                                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-4 py-2 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                    placeholder="e.g., My Favorite Story"
                                />
                            </div>
                        )}

                        <div className="space-y-2">
                            <label className="text-sm font-medium text-slate-300">
                                {type === "WORD" ? "Word (Kanji/Kana)" : type === "SENTENCE" ? "Sentence" : "Content"}
                            </label>
                            {type === "ARTICLE" ? (
                                <textarea
                                    name="content"
                                    required
                                    rows={10}
                                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-4 py-2 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
                                    placeholder="Enter the full text here..."
                                />
                            ) : (
                                <input
                                    name="content"
                                    required
                                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-4 py-2 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                    placeholder={type === "WORD" ? "e.g., 猫" : "e.g., 私は猫が好きです。"}
                                />
                            )}
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-medium text-slate-300">Reading (Kana) <span className="text-slate-500 font-normal text-xs ml-1">(Optional)</span></label>
                            <input
                                name="reading"
                                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-4 py-2 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                placeholder={type === "WORD" ? "e.g., ねこ" : "e.g., わたしはねこがすきです。"}
                            />
                        </div>

                        {type === "WORD" && (
                            <div className="space-y-2">
                                <label className="text-sm font-medium text-slate-300">Romaji <span className="text-slate-500 font-normal text-xs ml-1">(Optional)</span></label>
                                <input
                                    name="romaji"
                                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-4 py-2 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                    placeholder="e.g., neko"
                                />
                            </div>
                        )}
                    </div>

                    <div className="flex justify-end">
                        <Button type="submit" size="lg" className="bg-indigo-600 hover:bg-indigo-500">
                            <Save className="w-4 h-4 mr-2" /> Save to Library
                        </Button>
                    </div>
                </form>
            </div>
        </div>
    );
}

function TypeOption({ id, label, icon, selected, onClick }: { id: string, label: string, icon: React.ReactNode, selected: boolean, onClick: () => void }) {
    return (
        <div
            onClick={onClick}
            className={cn(
                "cursor-pointer p-4 rounded-xl border transition-all flex flex-col items-center gap-2 text-center",
                selected
                    ? "bg-indigo-600/10 border-indigo-500 text-indigo-400"
                    : "bg-slate-900/50 border-slate-800 text-slate-400 hover:bg-slate-800 hover:border-slate-700"
            )}
        >
            {icon}
            <span className="text-sm font-medium">{label}</span>
        </div>
    )
}
