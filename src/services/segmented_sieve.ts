/**
 * Segmented Sieve of Eratosthenes.
 * Finds all primes up to N using O(sqrt(N)) memory instead of O(N).
 * Processes the range in segments of size ~sqrt(N).
 * Time: O(N log log N)  Space: O(sqrt(N))
 *
 * Particularly useful for finding primes in a large range [lo, hi]
 * without needing to sieve from 1.
 */

/** Simple sieve for small primes up to sqrt(n) */
function simpleSieve(limit: number): number[] {
  const isComposite = new Uint8Array(limit + 1);
  const primes: number[] = [];
  for (let i = 2; i <= limit; i++) {
    if (!isComposite[i]) {
      primes.push(i);
      for (let j = i * i; j <= limit; j += i) {
        isComposite[j] = 1;
      }
    }
  }
  return primes;
}

/**
 * Find all primes up to n using segmented sieve.
 * @returns sorted array of primes <= n
 */
export function segmentedSieve(n: number): number[] {
  if (n < 2) return [];
  if (n < 10) return simpleSieve(n);

  const sqrtN = Math.ceil(Math.sqrt(n));
  const smallPrimes = simpleSieve(sqrtN);
  const result: number[] = [...smallPrimes.filter((p) => p <= n)];

  const segSize = sqrtN;

  // Process segments [lo, hi] starting from sqrtN+1
  for (let lo = sqrtN + 1; lo <= n; lo += segSize) {
    const hi = Math.min(lo + segSize - 1, n);
    const segLen = hi - lo + 1;
    const isComposite = new Uint8Array(segLen);

    for (const p of smallPrimes) {
      // First multiple of p >= lo
      let start = Math.ceil(lo / p) * p;
      if (start === p) start += p; // skip p itself
      for (let j = start; j <= hi; j += p) {
        isComposite[j - lo] = 1;
      }
    }

    for (let i = 0; i < segLen; i++) {
      if (!isComposite[i]) result.push(lo + i);
    }
  }

  return result;
}

/**
 * Find all primes in the closed interval [lo, hi] (1 <= lo <= hi).
 */
export function primesInRange(lo: number, hi: number): number[] {
  if (hi < 2) return [];
  const lo2 = Math.max(lo, 2);

  if (hi < 100) {
    return simpleSieve(hi).filter((p) => p >= lo2);
  }

  const sqrtHi = Math.ceil(Math.sqrt(hi));
  const smallPrimes = simpleSieve(sqrtHi);

  const segLen = hi - lo2 + 1;
  const isComposite = new Uint8Array(segLen);

  for (const p of smallPrimes) {
    let start = Math.ceil(lo2 / p) * p;
    if (start === p) start += p;
    for (let j = start; j <= hi; j += p) {
      isComposite[j - lo2] = 1;
    }
  }

  const result: number[] = [];
  for (let i = 0; i < segLen; i++) {
    if (!isComposite[i]) result.push(lo2 + i);
  }
  return result;
}

/** Count primes up to n (prime counting function π(n)) */
export function countPrimesUpTo(n: number): number {
  return segmentedSieve(n).length;
}
