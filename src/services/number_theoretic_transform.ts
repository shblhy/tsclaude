// Number Theoretic Transform (NTT): exact O(n log n) polynomial multiplication mod prime
// Uses MOD = 998244353 = 119 * 2^23 + 1, primitive root g = 3

function modpow(base: bigint, exp: bigint, mod: bigint): bigint {
  let result = 1n;
  base = base % mod;
  while (exp > 0n) {
    if (exp & 1n) result = result * base % mod;
    exp >>= 1n;
    base = base * base % mod;
  }
  return result;
}

export function ntt(a: bigint[], invert: boolean, MOD: bigint): void {
  const n = a.length;
  // Bit-reversal permutation
  for (let i = 1, j = 0; i < n; i++) {
    let bit = n >> 1;
    for (; j & bit; bit >>= 1) j ^= bit;
    j ^= bit;
    if (i < j) [a[i], a[j]] = [a[j], a[i]];
  }
  for (let len = 2; len <= n; len <<= 1) {
    const w = invert
      ? modpow(3n, MOD - 1n - (MOD - 1n) / BigInt(len), MOD)
      : modpow(3n, (MOD - 1n) / BigInt(len), MOD);
    for (let i = 0; i < n; i += len) {
      let wn = 1n;
      for (let j = 0; j < len / 2; j++) {
        const u = a[i + j];
        const v = a[i + j + len / 2] * wn % MOD;
        a[i + j] = (u + v) % MOD;
        a[i + j + len / 2] = (u - v + MOD) % MOD;
        wn = wn * w % MOD;
      }
    }
  }
  if (invert) {
    const n_inv = modpow(BigInt(n), MOD - 2n, MOD);
    for (let i = 0; i < n; i++) a[i] = a[i] * n_inv % MOD;
  }
}

export function intt(a: bigint[], MOD: bigint): void {
  ntt(a, true, MOD);
}

export function polyMultiplyMod(a: number[], b: number[], MOD: number): number[] {
  const mod = BigInt(MOD);
  const result_size = a.length + b.length - 1;
  let n = 1;
  while (n < result_size) n <<= 1;

  const fa: bigint[] = Array.from({ length: n }, (_, i) => BigInt(a[i] ?? 0));
  const fb: bigint[] = Array.from({ length: n }, (_, i) => BigInt(b[i] ?? 0));

  ntt(fa, false, mod);
  ntt(fb, false, mod);
  for (let i = 0; i < n; i++) fa[i] = fa[i] * fb[i] % mod;
  ntt(fa, true, mod);

  return Array.from({ length: result_size }, (_, i) => Number(fa[i]));
}
