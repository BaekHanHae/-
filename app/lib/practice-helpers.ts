import { prisma } from "@/lib/prisma";

export type PracticeMode = 'random-words' | 'random-sentences' | 'custom-words' | 'custom-sentences' | 'custom-articles';

export interface CustomContent {
    id: string;
    content: string;
    reading?: string | null;
    romaji?: string | null;
}

/**
 * Get user's custom practice content by type
 */
export async function getUserPracticeContent(
    userId: string,
    type: 'WORD' | 'SENTENCE' | 'ARTICLE'
): Promise<CustomContent[]> {
    const contents = await prisma.practiceContent.findMany({
        where: { userId, type },
        select: {
            id: true,
            content: true,
            reading: true,
            romaji: true
        },
        orderBy: { createdAt: 'desc' }
    });

    return contents;
}

/**
 * Get all custom content for a user (for practice mode selection)
 */
export async function getUserContentCounts(userId: string) {
    const [wordCount, sentenceCount, articleCount] = await Promise.all([
        prisma.practiceContent.count({ where: { userId, type: 'WORD' } }),
        prisma.practiceContent.count({ where: { userId, type: 'SENTENCE' } }),
        prisma.practiceContent.count({ where: { userId, type: 'ARTICLE' } }),
    ]);

    return {
        words: wordCount,
        sentences: sentenceCount,
        articles: articleCount,
    };
}
