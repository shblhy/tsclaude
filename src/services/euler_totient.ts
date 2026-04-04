/**
 * Euler's Totient Function φ(n)
 *
 * φ(n) counts integers in [1,n] that are coprime to n.
 * Uses the formula: φ(n) = n * Π(1 - 1/p) for each prime p | n.
 */

/** Single value: O(sqrt(n)) */
export function eulerTotient(n: number): number {
  let result = n;
  let temp = n;
  for (let p = 2; p * p <= temp; p++) {
    if (temp % p === 0) {
      while (temp % p === 0) temp = Math.floor(temp / p);
      result -= Math.floor(result / p);
    }
  }
  if (temp > 1) result -= Math.floor(result / temp);
  return result;
}

/** Sieve: compute φ(i) for all i in [1..n] in O(n log log n) */
export function totientSieve(n: number): number[] {
  const phi = Array.from({ length: n + 1 }, (_, i) => i);
  for (let i = 2; i <= n; i++) {
    if (phi[i] === i) {
      // i is prime
      for (let j = i; j <= n; j += i) {
        phi[j] -= Math.floor(phi[j] / i);
      }
    }
  }
  return phi;
}

/** Sum of φ(k) for k = 1..n */
export function sumTotients(n: number): number {
  const phi = totientSieve(n);
  let sum = 0;
  for (let k = 1; k <= n; k++) sum += phi[k];
  return sum;
}

/** Count of integers in [1,n] coprime to n (equals φ(n)) */
export function coprimeCount(n: number): number {
  return eulerTotient(n);
}
