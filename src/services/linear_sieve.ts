/**
 * Linear Sieve (Euler's Sieve) - O(n) time complexity
 * Each composite number is crossed out exactly once by its smallest prime factor
 */

export interface SieveResult {
  primes: number[];
  isPrime: boolean[];
  smallestPrimeFactor: number[];
}

export function linearSieve(n: number): SieveResult {
  const isPrime = new Array(n + 1).fill(true);
  const smallestPrimeFactor = new Array(n + 1).fill(0);
  const primes: number[] = [];

  isPrime[0] = false;
  isPrime[1] = false;

  for (let i = 2; i <= n; i++) {
    if (isPrime[i]) {
      primes.push(i);
      smallestPrimeFactor[i] = i;
    }

    for (const p of primes) {
      if (i * p > n) break;
      isPrime[i * p] = false;
      smallestPrimeFactor[i * p] = p;
      if (i % p === 0) break; // Key: ensures each composite marked once
    }
  }

  return { primes, isPrime, smallestPrimeFactor };
}

/**
 * Euler's totient function phi(n) for all n <= limit using linear sieve
 */
export function eulerPhi(limit: number): number[] {
  const { primes, isPrime, smallestPrimeFactor } = linearSieve(limit);
  const phi = new Array(limit + 1).fill(0);
  phi[1] = 1;

  for (let i = 2; i <= limit; i++) {
    if (isPrime[i]) {
      phi[i] = i - 1;
    } else {
      const spf = smallestPrimeFactor[i];
      const prev = i / spf;
      if (prev % spf === 0) {
        phi[i] = phi[prev] * spf;
      } else {
        phi[i] = phi[prev] * (spf - 1);
      }
    }
  }

  return phi;
}

/**
 * Mobius function mu(n) for all n <= limit using linear sieve
 * mu(n) = 1 if n is squarefree with even # of prime factors
 * mu(n) = -1 if n is squarefree with odd # of prime factors
 * mu(n) = 0 if n has a squared prime factor
 */
export function mobiusFunction(limit: number): number[] {
  const { primes, isPrime, smallestPrimeFactor } = linearSieve(limit);
  const mu = new Array(limit + 1).fill(0);
  mu[1] = 1;

  for (let i = 2; i <= limit; i++) {
    if (isPrime[i]) {
      mu[i] = -1;
    } else {
      const spf = smallestPrimeFactor[i];
      const prev = i / spf;
      if (prev % spf === 0) {
        mu[i] = 0; // squared prime factor
      } else {
        mu[i] = -mu[prev];
      }
    }
  }

  return mu;
}
