/** Modular arithmetic utilities using BigInt for precision. */

/** Fast modular exponentiation: base^exp mod m. */
export function modPow(base: bigint, exp: bigint, m: bigint): bigint {
  let result = 1n;
  base = ((base % m) + m) % m;
  while (exp > 0n) {
    if (exp & 1n) result = result * base % m;
    base = base * base % m;
    exp >>= 1n;
  }
  return result;
}

/** Modular multiplicative inverse via Fermat's little theorem (m must be prime). */
export function modInverse(a: bigint, m: bigint): bigint {
  return modPow(a, m - 2n, m);
}

/** n! mod m */
export function modFactorial(n: bigint, m: bigint): bigint {
  let f = 1n;
  for (let i = 2n; i <= n; i++) f = f * i % m;
  return f;
}

/** Modular integer class with operator overloading-style API. */
export class ModInt {
  readonly val: bigint;
  private readonly m: bigint;

  constructor(val: bigint, mod: bigint) {
    this.m = mod;
    this.val = ((val % mod) + mod) % mod;
  }

  private wrap(v: bigint): ModInt { return new ModInt(v, this.m); }

  add(other: ModInt): ModInt { return this.wrap(this.val + other.val); }
  sub(other: ModInt): ModInt { return this.wrap(this.val - other.val); }
  mul(other: ModInt): ModInt { return this.wrap(this.val * other.val); }
  div(other: ModInt): ModInt { return this.wrap(this.val * modInverse(other.val, this.m)); }
  pow(exp: bigint): ModInt  { return this.wrap(modPow(this.val, exp, this.m)); }
  eq(other: ModInt): boolean { return this.val === other.val; }
  toString(): string { return this.val.toString(); }
}
