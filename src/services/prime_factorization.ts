/**
 * Prime Factorization utilities.
 * Provides trial division factorization and a Smallest Prime Factor (SPF) sieve.
 */

/** Return sorted list of prime factors with repetition. O(sqrt(n)). */
export function factorize(n: number): number[] {
  const factors: number[] = [];
  for (let d = 2; d * d <= n; d++) {
    while (n % d === 0) {
      factors.push(d);
      n = Math.floor(n / d);
    }
  }
  if (n > 1) factors.push(n);
  return factors;
}

/** Return Map<prime, exponent> for n. O(sqrt(n)). */
export function factorizeMap(n: number): Map<number, number> {
  const map = new Map<number, number>();
  for (let d = 2; d * d <= n; d++) {
    while (n % d === 0) {
      map.set(d, (map.get(d) ?? 0) + 1);
      n = Math.floor(n / d);
    }
  }
  if (n > 1) map.set(n, (map.get(n) ?? 0) + 1);
  return map;
}

/** Return the smallest prime factor of n >= 2. O(sqrt(n)). */
export function smallestPrimeFactor(n: number): number {
  if (n < 2) throw new Error('n must be >= 2');
  for (let d = 2; d * d <= n; d++) {
    if (n % d === 0) return d;
  }
  return n;
}

/**
 * Build Smallest Prime Factor sieve up to limit.
 * spf[i] = smallest prime factor of i for 2 <= i <= limit.
 * O(n log log n).
 */
export function sieveSmallestPrimeFactor(limit: number): number[] {
  const spf = Array.from({ length: limit + 1 }, (_, i) => i);
  for (let i = 2; i * i <= limit; i++) {
    if (spf[i] === i) {
      // i is prime
      for (let j = i * i; j <= limit; j += i) {
        if (spf[j] === j) spf[j] = i;
      }
    }
  }
  return spf;
}
