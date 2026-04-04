/**
 * Knuth-Morris-Pratt All Occurrences
 * Finds all (including overlapping) occurrences of pattern in text in O(n+m).
 */
export class KnuthMorrisPrattAll {
  private text: string;

  constructor(text: string) {
    this.text = text;
  }

  /** Build KMP failure (partial match) table */
  buildFailure(pattern: string): number[] {
    const m = pattern.length;
    const f = new Array<number>(m).fill(0);
    let k = 0;
    for (let i = 1; i < m; i++) {
      while (k > 0 && pattern[k] !== pattern[i]) k = f[k - 1];
      if (pattern[k] === pattern[i]) k++;
      f[i] = k;
    }
    return f;
  }

  /** Find all start indices of pattern in text (overlapping) */
  findAll(pattern: string): number[] {
    const n = this.text.length;
    const m = pattern.length;
    if (m === 0 || m > n) return [];
    const f = this.buildFailure(pattern);
    const results: number[] = [];
    let k = 0;
    for (let i = 0; i < n; i++) {
      while (k > 0 && pattern[k] !== this.text[i]) k = f[k - 1];
      if (pattern[k] === this.text[i]) k++;
      if (k === m) {
        results.push(i - m + 1);
        k = f[k - 1]; // allow overlapping
      }
    }
    return results;
  }

  /** Count non-overlapping occurrences */
  countOccurrences(pattern: string): number {
    return this.findAll(pattern).length;
  }
}
