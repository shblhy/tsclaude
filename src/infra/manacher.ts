export class Manacher {
  private text: string;
  private processed: string;
  private p: number[];

  constructor(text: string) {
    this.text = text;
    this.processed = this.preprocess(text);
    this.p = this.computePalindromes();
  }

  private preprocess(s: string): string {
    if (s.length === 0) return '^$';
    let result = '^';
    for (const char of s) {
      result += '#' + char;
    }
    result += '#$';
    return result;
  }

  private computePalindromes(): number[] {
    const n = this.processed.length;
    const p = Array(n).fill(0);
    let center = 0;
    let right = 0;

    for (let i = 1; i < n - 1; i++) {
      const mirror = 2 * center - i;

      if (i < right) {
        p[i] = Math.min(right - i, p[mirror]);
      }

      while (this.processed[i + p[i] + 1] === this.processed[i - p[i] - 1]) {
        p[i]++;
      }

      if (i + p[i] > right) {
        center = i;
        right = i + p[i];
      }
    }

    return p;
  }

  longestPalindrome(): string {
    let maxLen = 0;
    let centerIndex = 0;

    for (let i = 1; i < this.p.length - 1; i++) {
      if (this.p[i] > maxLen) {
        maxLen = this.p[i];
        centerIndex = i;
      }
    }

    const start = Math.floor((centerIndex - maxLen) / 2);
    return this.text.substring(start, start + maxLen);
  }

  allPalindromes(): string[] {
    const palindromes = new Set<string>();

    for (let i = 1; i < this.p.length - 1; i++) {
      for (let len = this.p[i]; len > 0; len--) {
        const start = Math.floor((i - len) / 2);
        const palindrome = this.text.substring(start, start + len);
        if (palindrome.length > 1) {
          palindromes.add(palindrome);
        }
      }
    }

    return Array.from(palindromes);
  }
}
