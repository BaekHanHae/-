"use server";

import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";

const ContentSchema = z.object({
    type: z.enum(["WORD", "SENTENCE", "ARTICLE"]),
    content: z.string().min(1, "Content is required"),
    reading: z.string().optional(),
    romaji: z.string().optional(),
    title: z.string().optional(),
});

export async function addContent(formData: FormData) {
    const session = await auth();
    if (!session?.user?.id) {
        throw new Error("Unauthorized");
    }

    const rawData = {
        type: formData.get("type"),
        content: formData.get("content"),
        reading: formData.get("reading"),
        romaji: formData.get("romaji"),
        title: formData.get("title"),
    };

    const validated = ContentSchema.safeParse(rawData);

    if (!validated.success) {
        return { error: "Invalid data" };
    }

    const { type, content, reading, romaji, title } = validated.data;

    try {
        await prisma.practiceContent.create({
            data: {
                userId: session.user.id,
                type,
                content,
                reading: reading || null,
                romaji: romaji || null,
                title: title || null,
            },
        });
    } catch (error) {
        console.error("Failed to add content:", error);
        return { error: "Database error" };
    }

    revalidatePath("/dashboard/library");
    redirect("/dashboard/library");
}

export async function deleteContent(id: string) {
    const session = await auth();
    if (!session?.user?.id) {
        throw new Error("Unauthorized");
    }

    try {
        await prisma.practiceContent.delete({
            where: {
                id,
                userId: session.user.id, // Ensure ownership
            },
        });
    } catch (error) {
        console.error("Failed to delete content:", error);
        return { error: "Database error" };
    }

    revalidatePath("/dashboard/library");
}

export async function updateContent(formData: FormData) {
    const session = await auth();
    if (!session?.user?.id) {
        throw new Error("Unauthorized");
    }

    const id = formData.get("id") as string;
    const rawData = {
        type: formData.get("type"),
        content: formData.get("content"),
        reading: formData.get("reading"),
        romaji: formData.get("romaji"),
        title: formData.get("title"),
    };

    const validated = ContentSchema.safeParse(rawData);

    if (!validated.success) {
        return { error: "Invalid data" };
    }

    const { type, content, reading, romaji, title } = validated.data;

    try {
        await prisma.practiceContent.update({
            where: {
                id,
                userId: session.user.id, // Ensure ownership
            },
            data: {
                type,
                content,
                reading: reading || null,
                romaji: romaji || null,
                title: title || null,
            },
        });
    } catch (error) {
        console.error("Failed to update content:", error);
        return { error: "Database error" };
    }

    revalidatePath("/dashboard/library");
    redirect("/dashboard/library");
}

export async function bulkAddContent(formData: FormData) {
    const session = await auth();
    if (!session?.user?.id) {
        throw new Error("Unauthorized");
    }

    const method = formData.get("method") as string;
    const type = formData.get("type") as "WORD" | "SENTENCE" | "ARTICLE";

    let items: Array<{
        content: string;
        reading?: string;
        romaji?: string;
        title?: string;
    }> = [];

    try {
        if (method === "csv") {
            const file = formData.get("file") as File;
            if (!file) {
                return { error: "No file uploaded" };
            }

            const text = await file.text();
            const lines = text.split("\n").filter(line => line.trim());

            for (const line of lines) {
                const [content, reading, romaji, title] = line.split(",").map(s => s.trim());
                if (content) {
                    items.push({
                        content,
                        reading: reading || undefined,
                        romaji: romaji || undefined,
                        title: title || undefined,
                    });
                }
            }
        } else if (method === "text") {
            const bulkText = formData.get("bulkText") as string;
            if (!bulkText) {
                return { error: "No text provided" };
            }

            const lines = bulkText.split("\n").filter(line => line.trim());

            for (const line of lines) {
                const [content, reading, romaji, title] = line.split(",").map(s => s.trim());
                if (content) {
                    items.push({
                        content,
                        reading: reading || undefined,
                        romaji: romaji || undefined,
                        title: title || undefined,
                    });
                }
            }
        }

        // Bulk insert
        if (items.length === 0) {
            return { error: "No valid items found" };
        }

        await prisma.practiceContent.createMany({
            data: items.map(item => ({
                userId: session.user.id!,
                type,
                content: item.content,
                reading: item.reading || null,
                romaji: item.romaji || null,
                title: item.title || null,
            })),
        });

        console.log(`✅ Successfully added ${items.length} items`);
    } catch (error) {
        console.error("Failed to bulk add content:", error);
        return { error: "Failed to process items" };
    }

    revalidatePath("/dashboard/library");
    redirect("/dashboard/library");
}
