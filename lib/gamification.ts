export const LEVEL_Thresholds = [
    0, 100, 300, 600, 1000, 1500, 2100, 2800, 3600, 4500, 5500, 6600, 7800, 9100, 10500
];

export function calculateXP(wpm: number, accuracy: number, duration: number): number {
    // Base XP: 1 XP per second of practice
    let xp = duration;

    // WPM Bonus: +1 XP for every 10 WPM
    xp += Math.floor(wpm / 10);

    // Accuracy Bonus: Multiplier
    // 100% -> 1.5x
    // 95%+ -> 1.2x
    // 90%+ -> 1.0x (No bonus)
    // Below 90% -> 0.8x (Penalty)
    if (accuracy === 100) {
        xp = Math.floor(xp * 1.5);
    } else if (accuracy >= 95) {
        xp = Math.floor(xp * 1.2);
    } else if (accuracy < 90) {
        xp = Math.floor(xp * 0.8);
    }

    return Math.max(1, xp); // Minimum 1 XP
}

export function calculateLevel(totalXP: number): { level: number; nextLevelXP: number; progress: number } {
    let level = 1;
    let nextLevelXP = LEVEL_Thresholds[1];

    for (let i = 1; i < LEVEL_Thresholds.length; i++) {
        if (totalXP >= LEVEL_Thresholds[i]) {
            level = i + 1;
            nextLevelXP = LEVEL_Thresholds[i + 1] || LEVEL_Thresholds[i] * 1.2; // Fallback for high levels
        } else {
            break;
        }
    }

    const currentLevelBaseXP = LEVEL_Thresholds[level - 1];
    const progress = Math.min(100, Math.floor(((totalXP - currentLevelBaseXP) / (nextLevelXP - currentLevelBaseXP)) * 100));

    return { level, nextLevelXP, progress };
}

export function checkStreak(lastPracticeDate: Date | null): { streak: number; isNewDay: boolean } {
    if (!lastPracticeDate) return { streak: 1, isNewDay: true };

    const now = new Date();
    const last = new Date(lastPracticeDate);

    // Reset time part to compare dates only
    now.setHours(0, 0, 0, 0);
    last.setHours(0, 0, 0, 0);

    const diffTime = Math.abs(now.getTime() - last.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays === 0) {
        // Same day, streak doesn't change
        return { streak: 0, isNewDay: false }; // 0 indicates no change needed
    } else if (diffDays === 1) {
        // Consecutive day
        return { streak: 1, isNewDay: true }; // +1 to streak
    } else {
        // Missed a day
        return { streak: -1, isNewDay: true }; // Reset to 1 (indicated by -1 flag or handle in caller)
    }
}
