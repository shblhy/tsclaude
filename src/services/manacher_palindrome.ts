/**
 * ManacherPalindrome Manacher算法
 * - O(n)求所有回文子串的半径
 * - 支持查找最长回文子串
 */

export class ManacherPalindrome {
  private p: number[];
  private t: string;

  constructor(s: string) {
    // Transform: insert # between chars
    this.t = '#' + s.split('').join('#') + '#';
    const n = this.t.length;
    this.p = new Array(n).fill(0);
    let c = 0, r = 0;
    for (let i = 0; i < n; i++) {
      if (i < r) this.p[i] = Math.min(r - i, this.p[2 * c - i]);
      while (i + this.p[i] + 1 < n && i - this.p[i] - 1 >= 0 &&
             this.t[i + this.p[i] + 1] === this.t[i - this.p[i] - 1]) {
        this.p[i]++;
      }
      if (i + this.p[i] > r) {
        c = i;
        r = i + this.p[i];
      }
    }
  }

  longestPalindrome(): string {
    let maxLen = 0, center = 0;
    for (let i = 0; i < this.t.length; i++) {
      if (this.p[i] > maxLen) {
        maxLen = this.p[i];
        center = i;
      }
    }
    const start = (center - maxLen) / 2;
    return this.t.replace(/#/g, '').slice(start, start + maxLen);
  }

  // Get palindrome radius array (in original string coords)
  getRadii(): number[] {
    // Only odd-indexed positions in t correspond to original chars
    const result: number[] = [];
    for (let i = 1; i < this.t.length; i += 2) {
      result.push(this.p[i]);
    }
    return result;
  }
}
