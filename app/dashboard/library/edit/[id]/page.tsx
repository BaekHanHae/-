import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import { updateContent } from "@/app/lib/library-actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default async function EditContentPage({ params }: { params: { id: string } }) {
    const session = await auth();
    if (!session?.user?.id) {
        redirect("/login");
    }

    const content = await prisma.practiceContent.findUnique({
        where: { id: params.id, userId: session.user.id },
    });

    if (!content) {
        redirect("/dashboard/library");
    }

    return (
        <div className="min-h-screen bg-slate-950 text-white p-8">
            <div className="max-w-2xl mx-auto">
                <div className="flex items-center gap-4 mb-8">
                    <Link href="/dashboard/library">
                        <Button variant="ghost" size="icon" className="text-slate-400 hover:text-white hover:bg-slate-800">
                            <ArrowLeft className="w-5 h-5" />
                        </Button>
                    </Link>
                    <div>
                        <h1 className="text-2xl font-bold">Edit Content</h1>
                        <p className="text-slate-400 text-sm">Update your practice material</p>
                    </div>
                </div>

                <form action={updateContent} className="space-y-6">
                    <input type="hidden" name="id" value={content.id} />
                    <input type="hidden" name="type" value={content.type} />

                    {content.type === 'ARTICLE' && (
                        <div>
                            <label htmlFor="title" className="block text-sm font-medium text-slate-300 mb-2">
                                Title (Optional)
                            </label>
                            <Input
                                id="title"
                                name="title"
                                defaultValue={content.title || ''}
                                placeholder="e.g., Spring Flowers"
                                className="bg-slate-800 border-slate-700"
                            />
                        </div>
                    )}

                    <div>
                        <label htmlFor="content" className="block text-sm font-medium text-slate-300 mb-2">
                            Content (Japanese) *
                        </label>
                        {content.type === 'ARTICLE' ? (
                            <Textarea
                                id="content"
                                name="content"
                                required
                                defaultValue={content.content}
                                rows={8}
                                className="bg-slate-800 border-slate-700 font-japanese"
                                placeholder="日本語のテキストを入力してください"
                            />
                        ) : (
                            <Input
                                id="content"
                                name="content"
                                required
                                defaultValue={content.content}
                                className="bg-slate-800 border-slate-700 font-japanese"
                                placeholder="e.g., 桜"
                            />
                        )}
                    </div>

                    <div>
                        <label htmlFor="reading" className="block text-sm font-medium text-slate-300 mb-2">
                            Reading (Hiragana/Katakana)
                        </label>
                        {content.type === 'ARTICLE' ? (
                            <Textarea
                                id="reading"
                                name="reading"
                                defaultValue={content.reading || ''}
                                rows={6}
                                className="bg-slate-800 border-slate-700 font-japanese"
                                placeholder="さくら"
                            />
                        ) : (
                            <Input
                                id="reading"
                                name="reading"
                                defaultValue={content.reading || ''}
                                className="bg-slate-800 border-slate-700 font-japanese"
                                placeholder="さくら"
                            />
                        )}
                    </div>

                    <div>
                        <label htmlFor="romaji" className="block text-sm font-medium text-slate-300 mb-2">
                            Romaji (Optional)
                        </label>
                        <Input
                            id="romaji"
                            name="romaji"
                            defaultValue={content.romaji || ''}
                            className="bg-slate-800 border-slate-700"
                            placeholder="sakura"
                        />
                    </div>

                    <div className="flex gap-3">
                        <Button type="submit" className="flex-1 bg-indigo-600 hover:bg-indigo-500">
                            Save Changes
                        </Button>
                        <Link href="/dashboard/library" className="flex-1">
                            <Button type="button" variant="outline" className="w-full border-slate-700 hover:bg-slate-800">
                                Cancel
                            </Button>
                        </Link>
                    </div>
                </form>
            </div>
        </div>
    );
}
