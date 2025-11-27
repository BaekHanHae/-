import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Plus, Trash2, Book, FileText, Type, ArrowLeft, Edit, Upload } from "lucide-react";
import { deleteContent } from "@/app/lib/library-actions";

async function getLibraryContent(userId: string) {
    return await prisma.practiceContent.findMany({
        where: { userId },
        orderBy: { createdAt: "desc" },
    });
}

export default async function LibraryPage() {
    const session = await auth();
    if (!session?.user?.id) {
        redirect("/login");
    }

    const contents = await getLibraryContent(session.user.id);

    return (
        <div className="min-h-screen bg-slate-950 text-white p-8">
            <div className="max-w-5xl mx-auto">
                <header className="flex justify-between items-center mb-8">
                    <div className="flex items-center gap-4">
                        <Link href="/dashboard">
                            <Button variant="ghost" size="icon" className="text-slate-400 hover:text-white hover:bg-slate-800">
                                <ArrowLeft className="w-5 h-5" />
                            </Button>
                        </Link>
                        <div>
                            <h1 className="text-2xl font-bold">My Library</h1>
                            <p className="text-slate-400 text-sm">Manage your custom practice materials</p>
                        </div>
                    </div>
                    <div className="flex gap-2">
                        <Link href="/dashboard/library/bulk-add">
                            <Button variant="outline" className="border-slate-700 hover:bg-slate-800">
                                <Upload className="w-4 h-4 mr-2" /> Bulk Add
                            </Button>
                        </Link>
                        <Link href="/dashboard/library/add">
                            <Button className="bg-indigo-600 hover:bg-indigo-500">
                                <Plus className="w-4 h-4 mr-2" /> Add Content
                            </Button>
                        </Link>
                    </div>
                </header>

                <div className="grid gap-4">
                    {contents.length === 0 ? (
                        <div className="text-center py-20 bg-slate-900/30 rounded-2xl border border-slate-800 border-dashed">
                            <Book className="w-12 h-12 text-slate-600 mx-auto mb-4" />
                            <h3 className="text-lg font-medium text-slate-300 mb-2">Your library is empty</h3>
                            <p className="text-slate-500 mb-6">Add words, sentences, or articles to practice.</p>
                            <Link href="/dashboard/library/add">
                                <Button variant="outline" className="border-slate-700 hover:bg-slate-800">
                                    Create First Entry
                                </Button>
                            </Link>
                        </div>
                    ) : (
                        contents.map((item) => (
                            <div key={item.id} className="bg-slate-900/50 p-4 rounded-xl border border-slate-800 flex items-center justify-between group hover:border-slate-700 transition-colors">
                                <div className="flex items-center gap-4">
                                    <div className="p-3 rounded-lg bg-slate-800/50 text-slate-400">
                                        {item.type === 'WORD' && <Type className="w-5 h-5 text-emerald-400" />}
                                        {item.type === 'SENTENCE' && <FileText className="w-5 h-5 text-blue-400" />}
                                        {item.type === 'ARTICLE' && <Book className="w-5 h-5 text-purple-400" />}
                                    </div>
                                    <div>
                                        <div className="font-medium text-white flex items-center gap-2">
                                            {item.title || item.content.substring(0, 30) + (item.content.length > 30 ? "..." : "")}
                                            <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-800 text-slate-400 font-bold uppercase tracking-wider">
                                                {item.type}
                                            </span>
                                        </div>
                                        <div className="text-sm text-slate-500">
                                            {item.reading || "No reading provided"}
                                        </div>
                                    </div>
                                </div>

                                <div className="flex items-center gap-2">
                                    <Link href={`/dashboard/library/edit/${item.id}`}>
                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            className="text-slate-500 hover:text-indigo-400 hover:bg-indigo-400/10 opacity-0 group-hover:opacity-100 transition-opacity"
                                        >
                                            <Edit className="w-4 h-4" />
                                        </Button>
                                    </Link>
                                    <form action={deleteContent.bind(null, item.id)}>
                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            className="text-slate-500 hover:text-red-400 hover:bg-red-400/10 opacity-0 group-hover:opacity-100 transition-opacity"
                                            type="submit"
                                        >
                                            <Trash2 className="w-4 h-4" />
                                        </Button>
                                    </form>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </div>
        </div>
    );
}
