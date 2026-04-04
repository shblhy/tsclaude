/**
 * Necklace and Bracelet Counting via Burnside / Polya Enumeration
 *
 * necklaceCount(n, k): number of distinct necklaces with n beads and k colors
 *   (rotational equivalence only).
 *   Formula: (1/n) * sum_{d | n} phi(d) * k^(n/d)
 *
 * braceletCount(n, k): number of distinct bracelets (necklaces up to reflection).
 *   For odd  n: N(n,k)/2 + k^((n+1)/2) / 2
 *   For even n: N(n,k)/2 + k^(n/2) * (k+1) / 4
 */

/** Euler's totient of n. */
function phi(n: bigint): bigint {
  let result = n;
  let m = n;
  for (let p = 2n; p * p <= m; p++) {
    if (m % p === 0n) {
      while (m % p === 0n) m /= p;
      result = (result / p) * (p - 1n);
    }
  }
  if (m > 1n) result = (result / m) * (m - 1n);
  return result;
}

/** Integer power: base^exp. */
function pow(base: bigint, exp: bigint): bigint {
  let result = 1n;
  let b = base;
  let e = exp;
  while (e > 0n) {
    if (e & 1n) result *= b;
    b *= b;
    e >>= 1n;
  }
  return result;
}

/** Number of distinct necklaces with n beads using k colors (rotation equivalence). */
export function necklaceCount(n: number, k: number): number {
  if (n <= 0 || k <= 0) throw new RangeError("n and k must be positive");
  const N = BigInt(n);
  const K = BigInt(k);
  let sum = 0n;
  for (let d = 1n; d <= N; d++) {
    if (N % d === 0n) {
      sum += phi(d) * pow(K, N / d);
    }
  }
  return Number(sum / N);
}

/** Number of distinct bracelets with n beads using k colors (rotation + reflection). */
export function braceletCount(n: number, k: number): number {
  if (n <= 0 || k <= 0) throw new RangeError("n and k must be positive");
  const N = BigInt(n);
  const K = BigInt(k);
  const neck = BigInt(necklaceCount(n, k));
  // Burnside: |Bracelets| = (N(n,k) + reflectionSum) / 2
  // reflectionSum = sum over n reflection axes of fixed points / n
  // For odd n:  n axes each fix k^((n+1)/2) necklaces → total = k^((n+1)/2)
  // For even n: n/2 axes through beads fix k^(n/2+1), n/2 axes between beads fix k^(n/2)
  //             → total = (k^(n/2+1) + k^(n/2)) / 2 per necklace computation? No.
  // Correct: B(n,k) = (N(n,k) + reflections_per_n) where
  //   odd n:  reflections = k^((n+1)/2)
  //   even n: reflections = (k^(n/2+1) + k^(n/2)) / 2
  // Then B = (neck + reflections) / 2? No, N already divides by n.
  // Standard formula (Burnside applied directly):
  //   B(n,k) = N(n,k)/2 + reflections/2 where for the dihedral group:
  //   odd n:  reflections / (2n) = k^((n+1)/2) / 2
  //   even n: reflections / (2n) = (k^(n/2+1) + k^(n/2)) / 4
  // So: B(n,k) = N(n,k)/2 + k^((n+1)/2)/2          for odd n
  //             = N(n,k)/2 + (k^(n/2+1)+k^(n/2))/4  for even n
  if (n % 2 === 1) {
    return Number((neck + pow(K, (N + 1n) / 2n)) / 2n);
  } else {
    return Number((neck + (pow(K, N / 2n + 1n) + pow(K, N / 2n)) / 2n) / 2n);
  }
}
