// Montgomery modular multiplication
// R = 2^k > n, precompute N' = -n^{-1} mod R
// REDC(T) = T * R^{-1} mod n without division by n
export class MontgomeryMul {
  private readonly n: bigint;
  private readonly k: number;
  private readonly R: bigint;      // 2^k
  private readonly Rmask: bigint;  // R - 1
  private readonly Nprime: bigint; // (-n)^{-1} mod R

  constructor(n: number) {
    if (n % 2 === 0) throw new Error("Modulus must be odd");
    this.n = BigInt(n);
    this.k = n.toString(2).length + 1;
    this.R = 1n << BigInt(this.k);
    this.Rmask = this.R - 1n;
    // Compute n' = n^{-1} mod R, then Nprime = R - n' (i.e. -n^{-1} mod R)
    const nInvR = MontgomeryMul.modInvPow2(this.n, this.k);
    this.Nprime = this.R - nInvR;
  }

  // Modular inverse of odd a mod 2^k using iterative lifting
  private static modInvPow2(a: bigint, k: number): bigint {
    let x = 1n; // a * x ≡ 1 (mod 2)
    for (let i = 2; i <= k; i++) {
      const mask = (1n << BigInt(i)) - 1n;
      if ((a * x) & (1n << BigInt(i - 1))) {
        x += 1n << BigInt(i - 1);
      }
      x &= mask;
    }
    return x;
  }

  // Montgomery REDC: returns T * R^{-1} mod n
  private redc(T: bigint): bigint {
    const m = (T & this.Rmask) * this.Nprime & this.Rmask;
    let t = (T + m * this.n) >> BigInt(this.k);
    if (t >= this.n) t -= this.n;
    return t;
  }

  // Enter Montgomery domain: x -> xR mod n
  toMont(x: bigint): bigint {
    return (x * this.R) % this.n;
  }

  // Exit Montgomery domain: xR -> x mod n
  fromMont(xR: bigint): bigint {
    return this.redc(xR);
  }

  // Multiply a*b mod n using Montgomery form
  mulmod(a: number, b: number): number {
    const aM = this.toMont(BigInt(a) % this.n);
    const bM = this.toMont(BigInt(b) % this.n);
    // REDC(aM * bM) = a*b*R mod n  -- still in Montgomery form
    const abM = this.redc(aM * bM);
    // Convert back: REDC(abM) = a*b mod n
    return Number(this.redc(abM));
  }
}

// Modular exponentiation a^e mod n (square-and-multiply with BigInt)
export function montgomeryPowMod(base: number, exp: number, mod: number): number {
  if (mod === 1) return 0;
  let result = 1n;
  let b = BigInt(base) % BigInt(mod);
  let e = BigInt(exp);
  const n = BigInt(mod);
  while (e > 0n) {
    if (e & 1n) result = (result * b) % n;
    b = (b * b) % n;
    e >>= 1n;
  }
  return Number(result);
}
