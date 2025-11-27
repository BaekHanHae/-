import { KANA_MAPPING } from './kana-mapping';

export interface Token {
    kana: string;
    romaji: string[]; // All valid romaji sequences for this token
    isSokuon?: boolean; // True if this is a small tsu acting as a double consonant
}

export class TypingEngine {
    private tokens: Token[] = [];
    private currentTokenIndex: number = 0;
    private currentInput: string = ""; // Input for the current token

    constructor(targetKana: string) {
        this.tokens = this.tokenize(targetKana);
    }

    /**
     * Parses a Kana string into typing tokens.
     */
    private tokenize(kana: string): Token[] {
        const tokens: Token[] = [];
        let i = 0;

        while (i < kana.length) {
            const char = kana[i];
            const nextChar = kana[i + 1];

            // Check for compounds (Yoon) first
            const compound = char + (nextChar || '');
            if (nextChar && ['ゃ', 'ゅ', 'ょ', 'ぁ', 'ぃ', 'ぅ', 'ぇ', 'ぉ'].includes(nextChar)) {
                // It's a compound like しゃ or ファ
                if (KANA_MAPPING[compound]) {
                    tokens.push({ kana: compound, romaji: KANA_MAPPING[compound] });
                    i += 2;
                    continue;
                }
            }

            // Check for Sokuon (Small Tsu)
            if (char === 'っ') {
                // If it's at the end, treat as 'xtu' or 'ltu'
                if (!nextChar) {
                    tokens.push({ kana: char, romaji: KANA_MAPPING[char] });
                    i++;
                    continue;
                }

                // If followed by a valid consonant, it doubles it
                // We need to peek at the next token's valid romaji to know what consonant to expect
                // But for tokenization, we just mark it as Sokuon and handle logic in validation
                tokens.push({ kana: char, romaji: ['xtu', 'ltu'], isSokuon: true });
                i++;
                continue;
            }

            // Regular Kana
            if (KANA_MAPPING[char]) {
                tokens.push({ kana: char, romaji: KANA_MAPPING[char] });
            } else {
                // Fallback for unknown chars (like punctuation or Kanji if passed by mistake)
                tokens.push({ kana: char, romaji: [char] });
            }
            i++;
        }

        return tokens;
    }

    /**
     * Processes a keypress.
     * Returns true if the input was valid (accepted).
     */
    public handleInput(char: string): { accepted: boolean; completed: boolean } {
        if (this.isFinished()) return { accepted: false, completed: true };

        const token = this.tokens[this.currentTokenIndex];
        const nextInput = this.currentInput + char;

        // Special handling for Sokuon (っ)
        if (token.isSokuon) {
            // 1. Explicit typing: 'xtu', 'ltu'
            if (this.isValidPrefix(nextInput, token.romaji)) {
                this.currentInput = nextInput;
                if (this.isExactMatch(this.currentInput, token.romaji)) {
                    this.advanceToken();
                }
                return { accepted: true, completed: this.isFinished() };
            }

            // 2. Implicit typing: doubling the next consonant
            // We need to look ahead to the next token
            const nextToken = this.tokens[this.currentTokenIndex + 1];
            if (nextToken) {
                // Check if the char matches the start of any valid romaji for the NEXT token
                // AND it is a consonant (simplified check: not a,i,u,e,o,n)
                // Actually, we just check if 'char' is a valid start for nextToken
                // AND if we are at the start of the sokuon input (currentInput is empty)
                if (this.currentInput === "") {
                    const validNextStarts = nextToken.romaji.map(r => r[0]);
                    if (validNextStarts.includes(char)) {
                        // It's a match! We consume the sokuon immediately
                        this.advanceToken();
                        // But we DO NOT consume the char for the next token yet? 
                        // Wait, usually typing 'tt' for 'tta' means:
                        // 1st 't' completes 'っ'.
                        // 2nd 't' starts 'た'.
                        // So here, we complete 'っ' and return accepted.
                        // The caller needs to know we didn't "use up" the char for the *next* token?
                        // No, standard behavior: user types 't', 'っ' is done. User types 't' again, 'た' starts.
                        // So we accept 't', complete 'っ', and we are done with 'っ'.
                        // BUT, the 't' is technically "consumed" by the 'っ'.

                        // Let's verify: Target "ki-tte" (きって).
                        // Tokens: [ki], [っ], [te]
                        // User types 'k', 'i' -> [ki] done.
                        // User types 't'. 
                        // Engine sees [っ]. 't' matches start of [te]. 
                        // So [っ] is done.
                        // User types 't'.
                        // Engine sees [te]. 't' matches start of [te].
                        // User types 'e'. [te] done.

                        return { accepted: true, completed: this.isFinished() };
                    }
                }
            }
        }

        // Normal Token Handling
        if (this.isValidPrefix(nextInput, token.romaji)) {
            this.currentInput = nextInput;

            // Check if it's a complete match
            if (this.isExactMatch(this.currentInput, token.romaji)) {
                this.advanceToken();
            }

            return { accepted: true, completed: this.isFinished() };
        }

        // Special case for 'n' (ん)
        // If token is 'n', and user types 'n', it's a prefix.
        // If user types 'n' again, it's 'nn' -> complete.
        // If user types a consonant (e.g. 'k'), 'n' might be complete implicitly.
        // e.g. "n-ko" (んこ). User types 'n', 'k'.
        // 'n' is valid prefix for 'ん'.
        // 'nk' is NOT valid prefix for 'ん'.
        // But 'n' IS a valid COMPLETE match for 'ん' in some contexts (if followed by consonant).
        if (token.kana === 'ん' && this.currentInput === 'n') {
            // We have 'n' so far. The new char is 'char'.
            // If 'char' is NOT 'n', 'y', or vowel, we can accept 'n' as complete
            // and try to apply 'char' to the NEXT token.
            // But this engine handles one char at a time.
            // If we auto-complete 'ん', we need to re-process 'char' for the next token.
            // This adds complexity.

            // Simplified approach for now:
            // Require 'nn' or 'n' + compatible next char.
            // If user types 'k' and we are at 'n' state of 'ん':
            // 1. Complete 'ん'.
            // 2. Move to next token.
            // 3. Apply 'k' to next token.

            // Implementation:
            // If nextInput is invalid for current token, BUT currentInput was a valid *complete* form (single 'n'),
            // then we force complete current token and try to apply 'char' to next token.
            if (this.isExactMatch(this.currentInput, ['n'])) { // 'n' is in the list
                // Check if we can auto-complete
                // For 'ん', 'n' is valid if next char is not vowel/y/n.
                const isVowelOrY = ['a', 'i', 'u', 'e', 'o', 'y', 'n'].includes(char);
                if (!isVowelOrY) {
                    this.advanceToken();
                    // Recursively handle the input for the new token
                    return this.handleInput(char);
                }
            }
        }

        return { accepted: false, completed: this.isFinished() };
    }

    private isValidPrefix(input: string, targets: string[]): boolean {
        return targets.some(t => t.startsWith(input));
    }

    private isExactMatch(input: string, targets: string[]): boolean {
        return targets.includes(input);
    }

    private advanceToken() {
        this.currentTokenIndex++;
        this.currentInput = "";
    }

    public isFinished(): boolean {
        return this.currentTokenIndex >= this.tokens.length;
    }

    public getCurrentState() {
        return {
            tokens: this.tokens,
            currentIndex: this.currentTokenIndex,
            currentInput: this.currentInput,
        };
    }
}
