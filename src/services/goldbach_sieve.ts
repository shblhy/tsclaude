// Goldbach sieve: verify Goldbach's conjecture for small numbers
// Also: prime gap analysis and related prime-pair computations

/** Linear sieve: generates primes up to n with smallest prime factor table */
export function linearSieve(n: number): { primes: number[]; spf: number[] } {
  const spf = new Array(n + 1).fill(0); // smallest prime factor
  const primes: number[] = [];

  for (let i = 2; i <= n; i++) {
    if (spf[i] === 0) {
      spf[i] = i;
      primes.push(i);
    }
    for (const p of primes) {
      if (p > spf[i] || i * p > n) break;
      spf[i * p] = p;
    }
  }
  return { primes, spf };
}

/** Goldbach partition: find two primes that sum to n (n must be even >= 4) */
export function goldbachPartition(n: number): [number, number] | null {
  if (n < 4 || n % 2 !== 0) return null;
  const { spf } = linearSieve(n);
  const isPrime = (x: number) => x >= 2 && (spf[x] === x || spf[x] === 0);

  for (let p = 2; p <= n / 2; p++) {
    if (isPrime(p) && isPrime(n - p)) {
      return [p, n - p];
    }
  }
  return null;
}

/** Find all Goldbach partitions for n */
export function allGoldbachPartitions(n: number): Array<[number, number]> {
  if (n < 4 || n % 2 !== 0) return [];
  const { spf } = linearSieve(n);
  const isPrime = (x: number) => x >= 2 && spf[x] === x;
  const result: Array<[number, number]> = [];

  for (let p = 2; p <= n / 2; p++) {
    if (isPrime(p) && isPrime(n - p)) {
      result.push([p, n - p]);
    }
  }
  return result;
}

/** Verify Goldbach for all even numbers in [4, max] */
export function verifyGoldbach(max: number): boolean {
  for (let n = 4; n <= max; n += 2) {
    if (!goldbachPartition(n)) return false;
  }
  return true;
}

/** Prime gaps: list (prime, gap_to_next_prime) pairs up to n */
export function primeGaps(n: number): Array<{ prime: number; gap: number }> {
  const { primes } = linearSieve(n);
  const result: Array<{ prime: number; gap: number }> = [];
  for (let i = 0; i < primes.length - 1; i++) {
    result.push({ prime: primes[i], gap: primes[i + 1] - primes[i] });
  }
  return result;
}

/** Count primes up to n (pi function) */
export function countPrimes(n: number): number {
  return linearSieve(n).primes.length;
}
