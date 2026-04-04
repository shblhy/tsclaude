/** Manacher's algorithm handling both odd and even length palindromes */

export class ManacherEven {
  private readonly s: string;
  private readonly odd: number[];   // odd[i] = half-length of longest odd palindrome centered at i
  private readonly even: number[];  // even[i] = half-length of longest even palindrome centered between i-1 and i

  constructor(s: string) {
    this.s = s;
    this.odd = this.manacher(s, true);
    this.even = this.manacher(s, false);
  }

  private manacher(s: string, isOdd: boolean): number[] {
    const n = s.length;
    const r = new Array(n).fill(0);
    let l = 0, ri = -1;
    for (let i = 0; i < n; i++) {
      let k = isOdd
        ? (i > ri ? 1 : Math.min(r[l + ri - i], ri - i + 1))
        : (i > ri ? 0 : Math.min(r[l + ri - i + 1], ri - i + 1));
      if (isOdd) {
        while (i - k >= 0 && i + k < n && s[i - k] === s[i + k]) k++;
        r[i] = k--;
      } else {
        while (i - k - 1 >= 0 && i + k < n && s[i - k - 1] === s[i + k]) k++;
        r[i] = k--;
      }
      if (i + r[i] - (isOdd ? 1 : 0) > ri) {
        l = i - r[i] + (isOdd ? 1 : 0);
        ri = i + r[i] - (isOdd ? 1 : 0);
      }
    }
    return r;
  }

  /** Half-lengths of even palindromes: even[i] = half-length centered between i-1 and i */
  evenRadii(): number[] { return this.even; }

  /** Half-lengths of odd palindromes */
  oddRadii(): number[] { return this.odd; }

  /** Returns the longest palindromic substring */
  longestPalindrome(): string {
    const n = this.s.length;
    let bestLen = 1;
    let bestStart = 0;

    // Odd
    for (let i = 0; i < n; i++) {
      const len = 2 * this.odd[i] - 1;
      if (len > bestLen) { bestLen = len; bestStart = i - this.odd[i] + 1; }
    }
    // Even
    for (let i = 0; i < n; i++) {
      const len = 2 * this.even[i];
      if (len > bestLen) { bestLen = len; bestStart = i - this.even[i]; }
    }
    return this.s.slice(bestStart, bestStart + bestLen);
  }

  /** Count all palindromic substrings */
  countPalindromes(): number {
    let count = 0;
    for (const r of this.odd) count += r;    // each odd center contributes r palindromes
    for (const r of this.even) count += r;   // each even center contributes r palindromes
    return count;
  }
}
