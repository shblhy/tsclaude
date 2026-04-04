/**
 * Möbius Function μ(n) and Möbius Inversion
 *
 * μ(n) = 1  if n = 1
 * μ(n) = (-1)^k if n = p1*p2*...*pk (distinct primes)
 * μ(n) = 0  if n has a squared prime factor
 *
 * Inversion: if F(n) = Σ_{d|n} f(d), then f(n) = Σ_{d|n} μ(n/d) F(d)
 */

/** Single value: O(sqrt(n)) */
export function mobius(n: number): number {
  if (n === 1) return 1;
  let factors = 0;
  for (let p = 2; p * p <= n; p++) {
    if (n % p === 0) {
      factors++;
      n = Math.floor(n / p);
      if (n % p === 0) return 0; // p^2 divides original n
    }
  }
  if (n > 1) factors++; // remaining prime factor
  return factors % 2 === 0 ? 1 : -1;
}

/** Linear sieve: compute μ(i) for all i in [1..n] */
export function mobiusSieve(n: number): number[] {
  const mu = new Array<number>(n + 1).fill(0);
  const isComposite = new Array<boolean>(n + 1).fill(false);
  const primes: number[] = [];
  mu[1] = 1;

  for (let i = 2; i <= n; i++) {
    if (!isComposite[i]) {
      primes.push(i);
      mu[i] = -1;
    }
    for (const p of primes) {
      if (i * p > n) break;
      isComposite[i * p] = true;
      if (i % p === 0) {
        mu[i * p] = 0;
        break;
      } else {
        mu[i * p] = -mu[i];
      }
    }
  }
  return mu;
}

/** Get all divisors of n */
function divisors(n: number): number[] {
  const divs: number[] = [];
  for (let d = 1; d * d <= n; d++) {
    if (n % d === 0) {
      divs.push(d);
      if (d !== n / d) divs.push(n / d);
    }
  }
  return divs;
}

/** Sum of μ(d) for all divisors d of n. Equals 1 if n=1, else 0. */
export function sumMobius(n: number): number {
  return divisors(n).reduce((s, d) => s + mobius(d), 0);
}

/**
 * Möbius inversion formula:
 * Given F(n) = Σ_{d|n} f(d), compute f(n) = Σ_{d|n} μ(n/d) * F(d)
 */
export function mobiusInversion(n: number, F: (k: number) => number): number {
  return divisors(n).reduce((sum, d) => sum + mobius(Math.floor(n / d)) * F(d), 0);
}
