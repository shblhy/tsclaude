// Number Theoretic Transform (NTT) - exact polynomial multiplication over finite fields
// Uses prime modulus where primitive root exists, enabling exact integer convolution

export const nttMod = 998244353; // NTT-friendly prime: 2^23 * 7 * 17 + 1
const primitiveRoot = 3;

function modpow(base: number, exp: number, mod: number): number {
  let result = 1;
  base %= mod;
  while (exp > 0) {
    if (exp & 1) result = Number(BigInt(result) * BigInt(base) % BigInt(mod));
    base = Number(BigInt(base) * BigInt(base) % BigInt(mod));
    exp >>= 1;
  }
  return result;
}

function modmul(a: number, b: number, mod: number): number {
  return Number(BigInt(a) * BigInt(b) % BigInt(mod));
}

export class NTT {
  private mod: number;

  constructor(mod: number = nttMod) {
    this.mod = mod;
  }

  transform(a: number[], invert: boolean): number[] {
    const n = a.length;
    if (n === 1) return a;

    // Bit-reversal permutation
    for (let i = 1, j = 0; i < n; i++) {
      let bit = n >> 1;
      for (; j & bit; bit >>= 1) j ^= bit;
      j ^= bit;
      if (i < j) [a[i], a[j]] = [a[j], a[i]];
    }

    for (let len = 2; len <= n; len <<= 1) {
      const w = invert
        ? modpow(modpow(primitiveRoot, (this.mod - 1) / len, this.mod), this.mod - 2, this.mod)
        : modpow(primitiveRoot, (this.mod - 1) / len, this.mod);

      for (let i = 0; i < n; i += len) {
        let wn = 1;
        for (let j = 0; j < len / 2; j++) {
          const u = a[i + j];
          const v = modmul(a[i + j + len / 2], wn, this.mod);
          a[i + j] = (u + v) % this.mod;
          a[i + j + len / 2] = (u - v + this.mod) % this.mod;
          wn = modmul(wn, w, this.mod);
        }
      }
    }

    if (invert) {
      const nInv = modpow(n, this.mod - 2, this.mod);
      for (let i = 0; i < n; i++) {
        a[i] = modmul(a[i], nInv, this.mod);
      }
    }

    return a;
  }
}

export function nttConvolve(a: number[], b: number[], mod: number = nttMod): number[] {
  if (a.length === 0 || b.length === 0) return [];

  const resultLen = a.length + b.length - 1;
  let n = 1;
  while (n < resultLen) n <<= 1;

  const fa = [...a, ...new Array(n - a.length).fill(0)];
  const fb = [...b, ...new Array(n - b.length).fill(0)];

  const ntt = new NTT(mod);
  ntt.transform(fa, false);
  ntt.transform(fb, false);

  for (let i = 0; i < n; i++) {
    fa[i] = modmul(fa[i], fb[i], mod);
  }

  ntt.transform(fa, true);
  return fa.slice(0, resultLen);
}
