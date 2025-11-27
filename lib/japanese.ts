import * as wanakana from 'wanakana';

export interface JapaneseWord {
    kanji: string;
    reading: string; // Hiragana/Katakana
    romaji: string;
}

/**
 * Converts Romaji input to Hiragana.
 */
export function toKana(input: string): string {
    return wanakana.toKana(input);
}

/**
 * Checks if the user's Romaji input matches the target reading.
 * This is a simple check. For a real typing game, we might need more complex prefix matching.
 * But since we are asking for exact Romaji input in the prototype, we can match Romaji directly
 * OR convert input to Kana and match that.
 * 
 * Strategy:
 * The user types in Romaji.
 * We display the target in Kanji and Kana.
 * We expect the user to type the Romaji that corresponds to the Kana.
 */
export function checkMatch(inputRomaji: string, targetRomaji: string): boolean {
    return inputRomaji.toLowerCase() === targetRomaji.toLowerCase();
}

/**
 * Validates if the input is a valid prefix of the target.
 * Useful for real-time feedback.
 */
export function isPrefix(inputRomaji: string, targetRomaji: string): boolean {
    return targetRomaji.toLowerCase().startsWith(inputRomaji.toLowerCase());
}

// Sample data for testing
export const SAMPLE_WORDS: JapaneseWord[] = [
    { kanji: '猫', reading: 'ねこ', romaji: 'neko' },
    { kanji: '犬', reading: 'いぬ', romaji: 'inu' },
    { kanji: '日本', reading: 'にほん', romaji: 'nihon' },
    { kanji: '寿司', reading: 'すし', romaji: 'sushi' },
    { kanji: '桜', reading: 'さくら', romaji: 'sakura' },
    { kanji: '山', reading: 'やま', romaji: 'yama' },
    { kanji: '川', reading: 'かわ', romaji: 'kawa' },
    { kanji: '空', reading: 'そら', romaji: 'sora' },
    { kanji: '海', reading: 'うみ', romaji: 'umi' },
    { kanji: '世界', reading: 'せかい', romaji: 'sekai' },
];
