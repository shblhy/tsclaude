// Rabin-Karp fingerprint / Rabin fingerprint using rolling hash polynomial
export class RabinFingerprint {
  private readonly base: bigint;
  private readonly mod: bigint;

  constructor(base = 131n, mod = 1_000_000_007n) {
    this.base = base;
    this.mod = mod;
  }

  /** Compute hash of entire string */
  hash(s: string): bigint {
    let h = 0n;
    for (let i = 0; i < s.length; i++) {
      h = (h * this.base + BigInt(s.charCodeAt(i))) % this.mod;
    }
    return h;
  }

  /** Build prefix hash array and base powers for O(1) range queries */
  buildIndex(s: string): { prefixHash: bigint[]; powers: bigint[] } {
    const n = s.length;
    const prefixHash: bigint[] = new Array(n + 1).fill(0n);
    const powers: bigint[] = new Array(n + 1).fill(1n);
    for (let i = 0; i < n; i++) {
      prefixHash[i + 1] = (prefixHash[i] * this.base + BigInt(s.charCodeAt(i))) % this.mod;
      powers[i + 1] = (powers[i] * this.base) % this.mod;
    }
    return { prefixHash, powers };
  }

  /** Get hash of substring s[l..r] inclusive using prefix array */
  substringHash(prefixHash: bigint[], powers: bigint[], l: number, r: number): bigint {
    const len = r - l + 1;
    return (prefixHash[r + 1] - prefixHash[l] * powers[len] % this.mod + this.mod * this.mod) % this.mod;
  }

  /** Find all occurrences of pattern in text using rolling hash */
  search(text: string, pattern: string): number[] {
    const m = pattern.length;
    const n = text.length;
    if (m > n) return [];

    const patHash = this.hash(pattern);
    const { prefixHash, powers } = this.buildIndex(text);
    const results: number[] = [];

    for (let i = 0; i <= n - m; i++) {
      if (this.substringHash(prefixHash, powers, i, i + m - 1) === patHash) {
        if (text.slice(i, i + m) === pattern) {
          results.push(i);
        }
      }
    }
    return results;
  }

  /** Check if two strings are equal by comparing hashes */
  equal(a: string, b: string): boolean {
    return a.length === b.length && this.hash(a) === this.hash(b);
  }
}
