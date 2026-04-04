// Modular inverse table: precompute inverses 1..n modulo prime p in O(n)
// Uses recurrence: inv[i] = -(p/i) * inv[p%i] mod p

function mulmod(a: number, b: number, mod: number): number {
  return Number(BigInt(a) * BigInt(b) % BigInt(mod));
}

export class ModularInverseTable {
  private inv: number[];
  readonly mod: number;

  constructor(n: number, mod = 1_000_000_007) {
    this.mod = mod;
    this.inv = new Array(n + 1).fill(0);
    if (n >= 1) this.inv[1] = 1;
    for (let i = 2; i <= n; i++) {
      const q = Math.floor(mod / i);
      const r = mod % i;
      this.inv[i] = (mod - mulmod(q, this.inv[r], mod)) % mod;
    }
  }

  /** Get modular inverse of i (1-indexed) */
  get(i: number): number {
    if (i < 1 || i >= this.inv.length) {
      return this.computeInverse(i);
    }
    return this.inv[i];
  }

  /** Compute modular inverse using Fermat's little theorem (for prime mod) */
  computeInverse(a: number): number {
    return this.pow(a, this.mod - 2);
  }

  private pow(base: number, exp: number): number {
    let result = 1;
    base = ((base % this.mod) + this.mod) % this.mod;
    while (exp > 0) {
      if (exp & 1) result = mulmod(result, base, this.mod);
      base = mulmod(base, base, this.mod);
      exp >>= 1;
    }
    return result;
  }

  /** Compute modular fraction a/b mod p */
  divide(a: number, b: number): number {
    return mulmod(((a % this.mod) + this.mod) % this.mod, this.get(b), this.mod);
  }
}

/** Precompute factorial and inverse factorial for combinations */
export class CombinationTable {
  private fact: number[];
  private invFact: number[];
  readonly mod: number;

  constructor(n: number, mod = 1_000_000_007) {
    this.mod = mod;
    this.fact = new Array(n + 1).fill(1);
    this.invFact = new Array(n + 1).fill(1);
    for (let i = 1; i <= n; i++) this.fact[i] = mulmod(this.fact[i - 1], i, mod);
    this.invFact[n] = this.pow(this.fact[n], mod - 2);
    for (let i = n - 1; i >= 0; i--) this.invFact[i] = mulmod(this.invFact[i + 1], i + 1, mod);
  }

  private pow(base: number, exp: number): number {
    let result = 1;
    base = base % this.mod;
    while (exp > 0) {
      if (exp & 1) result = mulmod(result, base, this.mod);
      base = mulmod(base, base, this.mod);
      exp >>= 1;
    }
    return result;
  }

  /** C(n, k) mod p */
  C(n: number, k: number): number {
    if (k < 0 || k > n) return 0;
    return mulmod(mulmod(this.fact[n], this.invFact[k], this.mod), this.invFact[n - k], this.mod);
  }

  /** P(n, k) = n!/(n-k)! mod p */
  P(n: number, k: number): number {
    if (k < 0 || k > n) return 0;
    return mulmod(this.fact[n], this.invFact[n - k], this.mod);
  }
}
