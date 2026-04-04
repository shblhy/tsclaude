/**
 * Prime Counting Function pi(n)
 *
 * pi(n) = number of primes <= n
 *
 * Implementations:
 * 1. Simple sieve O(n log log n)
 * 2. Lucy_Hedgehog's DP sieve O(n^(3/4) / log n) - works for large n
 */

/**
 * Count primes up to n using a simple sieve of Eratosthenes.
 * O(n log log n) time, O(n) space.
 */
export function countPrimesUpTo(n: number): number {
  if (n < 2) return 0;
  const sieve = new Uint8Array(n + 1).fill(1);
  sieve[0] = sieve[1] = 0;
  for (let p = 2; p * p <= n; p++) {
    if (sieve[p]) {
      for (let k = p * p; k <= n; k += p) sieve[k] = 0;
    }
  }
  let count = 0;
  for (let i = 2; i <= n; i++) count += sieve[i];
  return count;
}

/**
 * Lucy_Hedgehog's prime counting DP sieve.
 * Computes pi(n) in O(n^(3/4)) time and O(sqrt(n)) space.
 * Based on the observation that pi(v) for all v = floor(n/k) can be computed
 * simultaneously.
 *
 * Returns pi(n).
 */
export function lucyDpPrimeCounting(n: number): number {
  const sqrtN = Math.floor(Math.sqrt(n));

  // We track S[v] = (number of integers in [2,v]) - (composites removed so far)
  // For large values: S[i] indexed by floor(n/i) for i=1..sqrtN
  // For small values: S[v] for v=1..sqrtN

  const small = new Array(sqrtN + 1).fill(0);
  const large = new Array(sqrtN + 1).fill(0);

  // Initialize: S[v] = v - 1 (count of integers in [2, v])
  for (let i = 1; i <= sqrtN; i++) {
    small[i] = i - 1;
    large[i] = Math.floor(n / i) - 1;
  }

  // Sieve
  for (let p = 2; p <= sqrtN; p++) {
    if (small[p] === small[p - 1]) continue; // p is not prime
    const pcnt = small[p - 1]; // pi(p-1)
    const p2 = p * p;

    // Update large[i] for i where floor(n/i) >= p^2
    for (let i = 1; i <= Math.min(sqrtN, Math.floor(n / p2)); i++) {
      const v = Math.floor(n / i);
      const vdivp = Math.floor(v / p);
      large[i] -= (vdivp <= sqrtN ? small[vdivp] : large[i * p]) - pcnt;
    }

    // Update small[i] for i where i >= p^2 and i <= sqrtN
    for (let i = sqrtN; i >= p2; i--) {
      small[i] -= small[Math.floor(i / p)] - pcnt;
    }
  }

  return large[1];
}

/**
 * Find the n-th prime (1-indexed) using a sieve with estimated upper bound.
 * Uses prime number theorem estimate for upper bound.
 */
export function nthPrime(n: number): number {
  if (n <= 0) throw new Error("n must be positive");

  // Upper bound estimate using PNT: p_n ~ n * ln(n * ln(n))
  let upper: number;
  if (n < 6) {
    upper = 15;
  } else {
    upper = Math.ceil(n * (Math.log(n) + Math.log(Math.log(n)))) + 3;
  }

  const sieve = new Uint8Array(upper + 1).fill(1);
  sieve[0] = sieve[1] = 0;
  for (let p = 2; p * p <= upper; p++) {
    if (sieve[p]) {
      for (let k = p * p; k <= upper; k += p) sieve[k] = 0;
    }
  }

  let count = 0;
  for (let i = 2; i <= upper; i++) {
    if (sieve[i]) {
      count++;
      if (count === n) return i;
    }
  }

  throw new Error(`Upper bound too small for n=${n}`);
}
