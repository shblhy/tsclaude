/**
 * Primitive Root modulo n
 *
 * g is a primitive root mod n if the multiplicative order of g mod n equals φ(n).
 * Primitive roots exist when n = 1, 2, 4, p^k, or 2*p^k for odd prime p.
 */

function modPow(base: number, exp: number, mod: number): number {
  let result = 1;
  base = ((base % mod) + mod) % mod;
  while (exp > 0) {
    if (exp & 1) result = result * base % mod;
    base = base * base % mod;
    exp >>= 1;
  }
  return result;
}

/** Euler's totient φ(n) */
function totient(n: number): number {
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

/** Prime factors of n (unique) */
function primeFactors(n: number): number[] {
  const factors: number[] = [];
  for (let p = 2; p * p <= n; p++) {
    if (n % p === 0) {
      factors.push(p);
      while (n % p === 0) n = Math.floor(n / p);
    }
  }
  if (n > 1) factors.push(n);
  return factors;
}

/** Multiplicative order of a mod n: smallest k>0 with a^k≡1 (mod n) */
export function orderOf(a: number, n: number): number {
  const phi = totient(n);
  // Order must divide φ(n); check each divisor
  const factors = primeFactors(phi);
  let order = phi;
  for (const p of factors) {
    while (order % p === 0 && modPow(a, Math.floor(order / p), n) === 1) {
      order = Math.floor(order / p);
    }
  }
  return order;
}

/** Check if g is a primitive root mod n */
export function isPrimitiveRoot(g: number, n: number): boolean {
  if (n === 1) return true;
  const phi = totient(n);
  if (modPow(g, phi, n) !== 1) return false;
  const factors = primeFactors(phi);
  for (const p of factors) {
    if (modPow(g, Math.floor(phi / p), n) === 1) return false;
  }
  return true;
}

/** Find smallest primitive root mod n (n must have a primitive root) */
export function primitiveRoot(n: number): number {
  if (n === 1) return 0;
  if (n === 2) return 1;
  for (let g = 2; g < n; g++) {
    if (isPrimitiveRoot(g, n)) return g;
  }
  return -1; // no primitive root
}

/** All primitive roots mod n in [1, n-1] */
export function allPrimitiveRoots(n: number): number[] {
  const roots: number[] = [];
  for (let g = 1; g < n; g++) {
    if (isPrimitiveRoot(g, n)) roots.push(g);
  }
  return roots;
}
