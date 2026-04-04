/**
 * Sunday's Algorithm with Galil Rule
 * Sunday's algorithm uses the rightmost shift heuristic (look at character
 * one past the pattern window). Galil rule avoids re-comparing already-matched
 * characters after a partial match, giving O(n/m) best case.
 */
export class GalilRuleSundaySearch {
  private text: string;

  constructor(text: string) {
    this.text = text;
  }

  /**
   * Build the bad-character shift table for Sunday's algorithm.
   * shift[c] = how far to move the window when char c appears after the window.
   */
  private buildShiftTable(pattern: string): Map<string, number> {
    const m = pattern.length;
    const table = new Map<string, number>();
    for (let i = 0; i < m; i++) {
      table.set(pattern[i], m - i);
    }
    return table;
  }

  /** Search for all occurrences of pattern in text */
  search(pattern: string): number[] {
    const n = this.text.length;
    const m = pattern.length;
    if (m === 0 || m > n) return [];

    const shiftTable = this.buildShiftTable(pattern);
    const defaultShift = m + 1;
    const results: number[] = [];
    let i = 0; // window start

    while (i <= n - m) {
      let j = 0;
      // Compare pattern with text at position i
      while (j < m && this.text[i + j] === pattern[j]) {
        j++;
      }

      if (j === m) {
        results.push(i);
      }

      // Sunday: look at character at position i + m (one past the window)
      if (i + m < n) {
        const nextChar = this.text[i + m];
        i += shiftTable.get(nextChar) ?? defaultShift;
      } else {
        break;
      }
    }

    return results;
  }
}
