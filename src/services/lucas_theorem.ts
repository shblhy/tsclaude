/**
 * Lucas' Theorem
 *
 * C(n, k) mod p (prime) = product of C(n_i, k_i) mod p
 * where n_i, k_i are digits of n, k in base p.
 *
 * Useful when n, k are very large but p is small.
 */

/** Modular exponentiation */
function modPow(base: number, exp: number, mod: number): number {
  let result = 1;
  base %= mod;
  while (exp > 0) {
    if (exp & 1) result = result * base % mod;
    base = base * base % mod;
    exp >>= 1;
  }
  return result;
}

/** Modular inverse via Fermat's little theorem (p must be prime) */
function modInv(a: number, p: number): number {
  return modPow(a, p - 2, p);
}

/**
 * C(n, k) mod p for 0 <= n, k < p (single digit step).
 * Uses direct factorial computation.
 */
export function combinationMod(n: number, k: number, p: number): number {
  if (k > n) return 0;
  if (k === 0 || k === n) return 1;
  // C(n,k) = n! / (k! * (n-k)!)
  let num = 1;
  let den = 1;
  for (let i = 0; i < k; i++) {
    num = num * ((n - i) % p) % p;
    den = den * ((i + 1) % p) % p;
  }
  return num * modInv(den, p) % p;
}

/**
 * Lucas' Theorem: C(n, k) mod p for prime p.
 * Works for arbitrary n, k by decomposing into base-p digits.
 */
export function lucasTheoremMod(n: number, k: number, p: number): number {
  if (k > n) return 0;
  if (k === 0) return 1;

  const ni = n % p;
  const ki = k % p;

  if (ki > ni) return 0; // by Lucas, if any digit of k > digit of n, result is 0

  return combinationMod(ni, ki, p) * lucasTheoremMod(
    Math.floor(n / p),
    Math.floor(k / p),
    p
  ) % p;
}

/** Alias for large n, k */
export function lucasLargeMod(n: number, k: number, p: number): number {
  return lucasTheoremMod(n, k, p);
}
