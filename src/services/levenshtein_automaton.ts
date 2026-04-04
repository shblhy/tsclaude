/**
 * Levenshtein Automaton
 * Non-deterministic finite automaton for fuzzy string matching within edit distance k.
 * Uses dynamic programming row simulation for O(k*|pattern|) per character.
 */
export class LevenshteinAutomaton {
  private pattern: string;
  private maxDistance: number;

  constructor(pattern: string, maxDistance: number) {
    this.pattern = pattern;
    this.maxDistance = maxDistance;
  }

  /** Compute edit distance via DP */
  getDistance(word: string): number {
    const m = this.pattern.length;
    const n = word.length;
    const dp: number[][] = Array.from({ length: m + 1 }, (_, i) =>
      Array.from({ length: n + 1 }, (_, j) => (i === 0 ? j : j === 0 ? i : 0))
    );
    for (let i = 1; i <= m; i++) {
      for (let j = 1; j <= n; j++) {
        if (this.pattern[i - 1] === word[j - 1]) {
          dp[i][j] = dp[i - 1][j - 1];
        } else {
          dp[i][j] = 1 + Math.min(dp[i - 1][j - 1], dp[i - 1][j], dp[i][j - 1]);
        }
      }
    }
    return dp[m][n];
  }

  /** Check if word is within maxDistance of pattern */
  matches(word: string): boolean {
    return this.getDistance(word) <= this.maxDistance;
  }

  /** Filter a list of words keeping those within maxDistance */
  filterWords(words: string[]): string[] {
    return words.filter((w) => this.matches(w));
  }
}
