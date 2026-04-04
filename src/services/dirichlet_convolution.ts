/**
 * Dirichlet Convolution and Multiplicative Number-Theoretic Functions
 *
 * Dirichlet convolution: (f * g)(n) = sum_{d|n} f(d) * g(n/d)
 * Fundamental operation in analytic number theory.
 */

/**
 * Compute the Dirichlet convolution (f * g) for n=1..N.
 * Input arrays are 1-indexed (index 0 unused).
 */
export function dirichletConvolve(f: number[], g: number[]): number[] {
  const N = f.length - 1;
  const h = new Array(N + 1).fill(0);
  for (let d = 1; d <= N; d++) {
    if (f[d] === 0) continue;
    for (let k = 1; d * k <= N; k++) {
      h[d * k] += f[d] * g[k];
    }
  }
  return h;
}

/**
 * Compute the Möbius function mu(n) for n=1..N using a sieve.
 */
export function mobiusFunction(N: number): number[] {
  const mu = new Array(N + 1).fill(1);
  const primes: number[] = [];
  const minPrime = new Array(N + 1).fill(0);

  for (let i = 2; i <= N; i++) {
    if (minPrime[i] === 0) {
      primes.push(i);
      minPrime[i] = i;
      mu[i] = -1;
    }
    for (const p of primes) {
      if (p > minPrime[i] || i * p > N) break;
      minPrime[i * p] = p;
      if (i % p === 0) {
        mu[i * p] = 0;
      } else {
        mu[i * p] = -mu[i];
      }
    }
  }
  return mu;
}

/**
 * Compute Euler's totient function phi(n) for n=1..N.
 * phi(n) = n * prod_{p|n} (1 - 1/p)
 */
export function eulerTotient(N: number): number[] {
  const phi = Array.from({ length: N + 1 }, (_, i) => i);
  for (let p = 2; p <= N; p++) {
    if (phi[p] === p) {
      // p is prime
      for (let k = p; k <= N; k += p) {
        phi[k] -= Math.floor(phi[k] / p);
      }
    }
  }
  return phi;
}

/**
 * Jordan's totient function J_k(n) = n^k * prod_{p|n} (1 - 1/p^k)
 * Generalizes Euler's totient (J_1 = phi).
 */
export function jordanTotient(N: number, k: number): number[] {
  const j = Array.from({ length: N + 1 }, (_, i) => Math.pow(i, k));
  for (let p = 2; p <= N; p++) {
    // Check if p is prime by seeing if it hasn't been modified
    if (Math.abs(j[p] - Math.pow(p, k)) < 0.5) {
      // p is prime
      const factor = 1 - 1 / Math.pow(p, k);
      for (let m = p; m <= N; m += p) {
        j[m] *= factor;
      }
    }
  }
  // Round to integers
  return j.map(Math.round);
}

/**
 * Liouville function lambda(n) = (-1)^Omega(n)
 * where Omega(n) is total number of prime factors with multiplicity.
 */
export function liouvilleFunction(N: number): number[] {
  const omega = new Array(N + 1).fill(0); // big omega
  for (let p = 2; p <= N; p++) {
    if (omega[p] === 0) {
      // p is prime
      for (let pk = p; pk <= N; pk *= p) {
        for (let m = pk; m <= N; m += pk) {
          omega[m]++;
        }
      }
    }
  }
  return omega.map((o, i) => (i === 0 ? 0 : Math.pow(-1, o)));
}

/**
 * Von Mangoldt function Lambda(n):
 * - log(p) if n = p^k for some prime p and k >= 1
 * - 0 otherwise
 */
export function mangoldtFunction(N: number): number[] {
  const Lambda = new Array(N + 1).fill(0);
  for (let p = 2; p <= N; p++) {
    // Check primality via smallest factor
    let isPrime = true;
    for (let f = 2; f * f <= p; f++) {
      if (p % f === 0) {
        isPrime = false;
        break;
      }
    }
    if (isPrime) {
      const logP = Math.log(p);
      for (let pk = p; pk <= N; pk *= p) {
        Lambda[pk] = logP;
      }
    }
  }
  return Lambda;
}
