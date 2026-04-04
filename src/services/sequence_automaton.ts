/** Sequence Automaton: O(n * |alphabet|) preprocessing for O(|pattern|) subsequence queries */

export class SequenceAutomaton {
  private readonly text: string;
  /** nxt[i][c] = smallest j >= i such that text[j] === c, or -1 */
  private readonly nxt: Map<string, number>[];
  private readonly n: number;

  constructor(text: string) {
    this.text = text;
    this.n = text.length;
    this.nxt = new Array(this.n + 1);

    // Build automaton table right-to-left
    this.nxt[this.n] = new Map<string, number>();
    for (let i = this.n - 1; i >= 0; i--) {
      this.nxt[i] = new Map(this.nxt[i + 1]);
      this.nxt[i].set(text[i], i);
    }
  }

  /** Check if pattern is a subsequence of text */
  isSubsequence(pattern: string): boolean {
    let pos = 0;
    for (const ch of pattern) {
      const next = this.nxt[pos]?.get(ch);
      if (next === undefined) return false;
      pos = next + 1;
    }
    return true;
  }

  /** Next occurrence of character ch at position >= start. Returns index or -1 */
  nextOccurrence(ch: string, start: number): number {
    if (start > this.n) return -1;
    return this.nxt[start]?.get(ch) ?? -1;
  }

  /** Count distinct subsequences of pattern in text using DP */
  countDistinctSubsequences(pattern: string): number {
    const m = pattern.length;
    // dp[i][j] = number of ways to match pattern[0..j-1] in text[0..i-1]
    const dp: number[] = new Array(m + 1).fill(0);
    dp[0] = 1;
    for (let i = 0; i < this.n; i++) {
      for (let j = m; j >= 1; j--) {
        if (this.text[i] === pattern[j - 1]) {
          dp[j] += dp[j - 1];
        }
      }
    }
    return dp[m];
  }
}
