// Polynomial String Hashing
// Computes rolling hash for efficient substring comparison
// hash(s[l..r]) = s[l]*p^(r-l) + s[l+1]*p^(r-l-1) + ... + s[r]
// O(n) preprocessing, O(1) per query

const BASE1 = 131n;
const MOD1 = 1_000_000_007n;
const BASE2 = 137n;
const MOD2 = 998_244_353n;

export class PolynomialHash {
  private h: bigint[];
  private pw: bigint[];
  private mod: bigint;
  private base: bigint;
  private n: number;

  constructor(s: string, base: bigint = BASE1, mod: bigint = MOD1) {
    this.n = s.length;
    this.base = base;
    this.mod = mod;
    this.h = new Array(s.length + 1).fill(0n);
    this.pw = new Array(s.length + 1).fill(1n);

    for (let i = 0; i < s.length; i++) {
      this.h[i + 1] = (this.h[i] * base + BigInt(s.charCodeAt(i))) % mod;
      this.pw[i + 1] = this.pw[i] * base % mod;
    }
  }

  // Get hash of s[l..r] (inclusive)
  getHash(l: number, r: number): number {
    const len = r - l + 1;
    let h = (this.h[r + 1] - this.h[l] * this.pw[len] % this.mod + this.mod * 2n) % this.mod;
    return Number(h);
  }

  // Get length of longest common prefix of s[l1..] and s[l2..] using binary search
  lcp(l1: number, r1: number, l2: number, r2: number): number {
    let lo = 0, hi = Math.min(r1 - l1 + 1, r2 - l2 + 1);
    while (lo < hi) {
      const mid = (lo + hi + 1) >> 1;
      if (this.getHash(l1, l1 + mid - 1) === this.getHash(l2, l2 + mid - 1)) lo = mid;
      else hi = mid - 1;
    }
    return lo;
  }
}

// Double hash for reduced collision probability
export function doubleHash(s: string, l: number, r: number): [number, number] {
  const h1 = new PolynomialHash(s, BASE1, MOD1);
  const h2 = new PolynomialHash(s, BASE2, MOD2);
  return [h1.getHash(l, r), h2.getHash(l, r)];
}

// Find all occurrences of pattern in text using hashing
export function hashSearch(text: string, pattern: string): number[] {
  const n = text.length, m = pattern.length;
  if (m > n) return [];

  const th = new PolynomialHash(text);
  const ph = new PolynomialHash(pattern);
  const target = ph.getHash(0, m - 1);
  const result: number[] = [];

  for (let i = 0; i <= n - m; i++) {
    if (th.getHash(i, i + m - 1) === target) {
      result.push(i);
    }
  }
  return result;
}
