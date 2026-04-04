// Polynomial Rolling Hash: multiple bases/mods for collision-resistant string hashing

export class PolynomialRollingHash {
  private readonly base: bigint;
  private readonly mod: bigint;

  constructor(base = 31n, mod = 1_000_000_007n) {
    this.base = base;
    this.mod = mod;
  }

  /** Compute hash of string */
  hash(s: string): bigint {
    let h = 0n;
    for (const c of s) {
      h = (h * this.base + BigInt(c.charCodeAt(0))) % this.mod;
    }
    return h;
  }

  /** Build prefix hash array for O(1) substring hashing */
  buildPrefix(s: string): { prefix: bigint[]; pows: bigint[] } {
    const n = s.length;
    const prefix: bigint[] = new Array(n + 1).fill(0n);
    const pows: bigint[] = new Array(n + 1).fill(1n);
    for (let i = 0; i < n; i++) {
      prefix[i + 1] = (prefix[i] * this.base + BigInt(s.charCodeAt(i))) % this.mod;
      pows[i + 1] = pows[i] * this.base % this.mod;
    }
    return { prefix, pows };
  }

  /** Get hash of s[l..r] inclusive */
  subHash(prefix: bigint[], pows: bigint[], l: number, r: number): bigint {
    return (prefix[r + 1] - prefix[l] * pows[r - l + 1] % this.mod + this.mod * this.mod) % this.mod;
  }

  /** Find all occurrences of pattern in text */
  findAll(text: string, pattern: string): number[] {
    const m = pattern.length;
    const n = text.length;
    if (m > n) return [];

    const ph = this.hash(pattern);
    const { prefix, pows } = this.buildPrefix(text);
    const results: number[] = [];
    for (let i = 0; i <= n - m; i++) {
      if (this.subHash(prefix, pows, i, i + m - 1) === ph) {
        results.push(i);
      }
    }
    return results;
  }

  /** Check if two substrings are equal */
  equalSubstrings(
    prefix1: bigint[], pows1: bigint[], l1: number, r1: number,
    prefix2: bigint[], pows2: bigint[], l2: number, r2: number
  ): boolean {
    if (r1 - l1 !== r2 - l2) return false;
    return this.subHash(prefix1, pows1, l1, r1) === this.subHash(prefix2, pows2, l2, r2);
  }
}

/** Double hashing for lower collision probability */
export class DoubleRollingHash {
  private h1: PolynomialRollingHash;
  private h2: PolynomialRollingHash;

  constructor() {
    this.h1 = new PolynomialRollingHash(31n, 1_000_000_007n);
    this.h2 = new PolynomialRollingHash(37n, 998_244_353n);
  }

  hash(s: string): [bigint, bigint] {
    return [this.h1.hash(s), this.h2.hash(s)];
  }

  findAll(text: string, pattern: string): number[] {
    const [p1, p2] = this.hash(pattern);
    const { prefix: pre1, pows: pow1 } = this.h1.buildPrefix(text);
    const { prefix: pre2, pows: pow2 } = this.h2.buildPrefix(text);
    const m = pattern.length;
    const n = text.length;
    const results: number[] = [];
    for (let i = 0; i <= n - m; i++) {
      if (this.h1.subHash(pre1, pow1, i, i + m - 1) === p1 &&
          this.h2.subHash(pre2, pow2, i, i + m - 1) === p2) {
        results.push(i);
      }
    }
    return results;
  }
}
