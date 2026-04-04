/**
 * PolynomialHash 多项式字符串哈希
 * - 使用双哈希减少碰撞
 * - O(n)预处理，O(1)子串哈希查询
 */

export class PolynomialHash {
  private h1: number[];
  private h2: number[];
  private pw1: number[];
  private pw2: number[];
  private MOD1 = 1_000_000_007;
  private MOD2 = 998_244_353;
  private BASE1 = 131;
  private BASE2 = 137;

  constructor(s: string) {
    const n = s.length;
    this.h1 = new Array(n + 1).fill(0);
    this.h2 = new Array(n + 1).fill(0);
    this.pw1 = new Array(n + 1).fill(1);
    this.pw2 = new Array(n + 1).fill(1);
    for (let i = 0; i < n; i++) {
      this.h1[i+1] = (this.h1[i] * this.BASE1 + s.charCodeAt(i)) % this.MOD1;
      this.h2[i+1] = (this.h2[i] * this.BASE2 + s.charCodeAt(i)) % this.MOD2;
      this.pw1[i+1] = this.pw1[i] * this.BASE1 % this.MOD1;
      this.pw2[i+1] = this.pw2[i] * this.BASE2 % this.MOD2;
    }
  }

  // Hash of s[l..r] (0-indexed inclusive), returns [h1, h2]
  getHash(l: number, r: number): [number, number] {
    const len = r - l + 1;
    const v1 = (this.h1[r+1] - this.h1[l] * this.pw1[len] % this.MOD1 + this.MOD1 * 2) % this.MOD1;
    const v2 = (this.h2[r+1] - this.h2[l] * this.pw2[len] % this.MOD2 + this.MOD2 * 2) % this.MOD2;
    return [v1, v2];
  }

  equal(l1: number, r1: number, l2: number, r2: number): boolean {
    if (r1 - l1 !== r2 - l2) return false;
    const [a1, a2] = this.getHash(l1, r1);
    const [b1, b2] = this.getHash(l2, r2);
    return a1 === b1 && a2 === b2;
  }
}
