"use server";

import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { calculateXP, calculateLevel, checkStreak } from "@/lib/gamification";
import { revalidatePath } from "next/cache";

export async function updateUserProgress(wpm: number, accuracy: number, duration: number) {
    const session = await auth();
    if (!session?.user?.id) {
        return { error: "Not authenticated" };
    }

    const userId = session.user.id;
    const user = await prisma.user.findUnique({
        where: { id: userId },
        select: { xp: true, streak: true, lastPracticeDate: true },
    });

    if (!user) {
        return { error: "User not found" };
    }

    // 1. Calculate XP
    const earnedXP = calculateXP(wpm, accuracy, duration);
    const newTotalXP = (user.xp || 0) + earnedXP;

    // 2. Calculate Level
    const { level } = calculateLevel(newTotalXP);

    // 3. Check Streak
    const { streak: streakChange, isNewDay } = checkStreak(user.lastPracticeDate);
    let newStreak = user.streak;

    if (streakChange === 1) {
        newStreak += 1;
    } else if (streakChange === -1) {
        newStreak = 1; // Reset to 1 (current day)
    } else if (streakChange === 0) {
        // Same day, keep current streak
    }

    // If it's the very first practice, streak should be 1
    if (!user.lastPracticeDate) {
        newStreak = 1;
    }

    // 4. Update User
    await prisma.user.update({
        where: { id: userId },
        data: {
            xp: newTotalXP,
            level: level,
            streak: newStreak,
            lastPracticeDate: new Date(),
        },
    });

    revalidatePath("/dashboard");
    return {
        success: true,
        earnedXP,
        newLevel: level,
        newStreak
    };
}
