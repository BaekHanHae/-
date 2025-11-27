import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { bulkAddContent } from "@/app/lib/library-actions";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import Link from "next/link";
import { ArrowLeft, Upload, FileSpreadsheet, ListPlus } from "lucide-react";

export default async function BulkAddPage() {
    const session = await auth();
    if (!session?.user?.id) {
        redirect("/login");
    }

    return (
        <div className="min-h-screen bg-slate-950 text-white p-8">
            <div className="max-w-4xl mx-auto">
                <div className="flex items-center gap-4 mb-8">
                    <Link href="/dashboard/library">
                        <Button variant="ghost" size="icon" className="text-slate-400 hover:text-white hover:bg-slate-800">
                            <ArrowLeft className="w-5 h-5" />
                        </Button>
                    </Link>
                    <div>
                        <h1 className="text-2xl font-bold">Bulk Add Content</h1>
                        <p className="text-slate-400 text-sm">Add multiple items at once</p>
                    </div>
                </div>

                <div className="grid md:grid-cols-2 gap-6">
                    {/* CSV Upload */}
                    <div className="bg-slate-900/50 p-6 rounded-2xl border border-slate-800">
                        <div className="flex items-center gap-3 mb-4">
                            <div className="p-3 rounded-lg bg-indigo-500/10">
                                <FileSpreadsheet className="w-6 h-6 text-indigo-400" />
                            </div>
                            <div>
                                <h2 className="text-lg font-semibold">CSV Upload</h2>
                                <p className="text-sm text-slate-400">Import from spreadsheet</p>
                            </div>
                        </div>

                        <form action={bulkAddContent} className="space-y-4">
                            <input type="hidden" name="method" value="csv" />

                            <div>
                                <label className="block text-sm font-medium text-slate-300 mb-2">
                                    Select Type
                                </label>
                                <select
                                    name="type"
                                    required
                                    className="w-full rounded-md border border-slate-700 bg-slate-800 px-3 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                >
                                    <option value="WORD">Words</option>
                                    <option value="SENTENCE">Sentences</option>
                                    <option value="ARTICLE">Articles</option>
                                </select>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-slate-300 mb-2">
                                    Upload CSV File
                                </label>
                                <input
                                    type="file"
                                    name="file"
                                    accept=".csv"
                                    required
                                    className="w-full text-sm text-slate-400 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-indigo-600 file:text-white hover:file:bg-indigo-500 file:cursor-pointer"
                                />
                                <p className="text-xs text-slate-500 mt-2">
                                    Format: content,reading,romaji,title (one per line)
                                </p>
                            </div>

                            <Button type="submit" className="w-full bg-indigo-600 hover:bg-indigo-500">
                                <Upload className="w-4 h-4 mr-2" />
                                Upload CSV
                            </Button>
                        </form>

                        <div className="mt-4 p-3 bg-slate-800/50 rounded-lg">
                            <p className="text-xs text-slate-400 font-mono">
                                Example CSV:<br />
                                桜,さくら,sakura,<br />
                                猫,ねこ,neko,<br />
                                こんにちは,こんにちは,konnichiwa,
                            </p>
                        </div>
                    </div>

                    {/* Bulk Text Input */}
                    <div className="bg-slate-900/50 p-6 rounded-2xl border border-slate-800">
                        <div className="flex items-center gap-3 mb-4">
                            <div className="p-3 rounded-lg bg-emerald-500/10">
                                <ListPlus className="w-6 h-6 text-emerald-400" />
                            </div>
                            <div>
                                <h2 className="text-lg font-semibold">Bulk Text Input</h2>
                                <p className="text-sm text-slate-400">Paste multiple items</p>
                            </div>
                        </div>

                        <form action={bulkAddContent} className="space-y-4">
                            <input type="hidden" name="method" value="text" />

                            <div>
                                <label className="block text-sm font-medium text-slate-300 mb-2">
                                    Select Type
                                </label>
                                <select
                                    name="type"
                                    required
                                    className="w-full rounded-md border border-slate-700 bg-slate-800 px-3 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                                >
                                    <option value="WORD">Words</option>
                                    <option value="SENTENCE">Sentences</option>
                                    <option value="ARTICLE">Articles</option>
                                </select>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-slate-300 mb-2">
                                    Paste Items (one per line)
                                </label>
                                <Textarea
                                    name="bulkText"
                                    required
                                    rows={10}
                                    className="bg-slate-800 border-slate-700 font-japanese"
                                    placeholder="桜,さくら,sakura&#10;猫,ねこ,neko&#10;こんにちは,こんにちは,konnichiwa"
                                />
                                <p className="text-xs text-slate-500 mt-2">
                                    Format: content,reading,romaji,title (comma-separated)
                                </p>
                            </div>

                            <Button type="submit" className="w-full bg-emerald-600 hover:bg-emerald-500">
                                <ListPlus className="w-4 h-4 mr-2" />
                                Add Items
                            </Button>
                        </form>
                    </div>
                </div>

                {/* Download Template */}
                <div className="mt-6 p-4 bg-slate-900/30 rounded-xl border border-slate-800">
                    <h3 className="text-sm font-semibold mb-2 flex items-center gap-2">
                        <FileSpreadsheet className="w-4 h-4 text-slate-400" />
                        CSV Template
                    </h3>
                    <p className="text-xs text-slate-400 mb-3">
                        Download a template to get started with CSV import
                    </p>
                    <Link href="/api/download-template">
                        <Button variant="outline" size="sm" className="border-slate-700 hover:bg-slate-800">
                            Download Template
                        </Button>
                    </Link>
                </div>
            </div>
        </div>
    );
}
