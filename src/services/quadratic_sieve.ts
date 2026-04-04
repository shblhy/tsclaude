// Quadratic Sieve (simplified / small-scale) for integer factorization
// For large n, combines trial division with Fermat's method and Pollard rho fallback.

function gcd(a: number, b: number): number {
  while (b) { [a, b] = [b, a % b]; }
  return a;
}

function isqrt(n: number): number {
  if (n < 0) return 0;
  let x = Math.floor(Math.sqrt(n));
  while (x * x > n) x--;
  while ((x + 1) * (x + 1) <= n) x++;
  return x;
}

function isPrime(n: number): boolean {
  if (n < 2) return false;
  if (n < 4) return true;
  if (n % 2 === 0 || n % 3 === 0) return false;
  for (let i = 5; i * i <= n; i += 6) {
    if (n % i === 0 || n % (i + 2) === 0) return false;
  }
  return true;
}

/** Trial division factorization for small n */
export function trialDivision(n: number): number[] {
  const factors: number[] = [];
  let d = 2;
  while (d * d <= n) {
    while (n % d === 0) { factors.push(d); n = Math.floor(n / d); }
    d++;
  }
  if (n > 1) factors.push(n);
  return factors;
}

/** Fermat factorization: n = a^2 - b^2 = (a-b)(a+b) */
function fermat(n: number): number {
  if (n % 2 === 0) return 2;
  let a = isqrt(n);
  if (a * a === n) return a; // perfect square
  a++;
  let b2 = a * a - n;
  while (true) {
    const b = isqrt(b2);
    if (b * b === b2) {
      return a - b; // factor found
    }
    a++;
    b2 = a * a - n;
    if (b2 > n) break;
  }
  return 1;
}

/** Pollard's rho algorithm */
function pollardRho(n: number): number {
  if (n % 2 === 0) return 2;
  let x = 2, y = 2, c = 1, d = 1;
  while (d === 1) {
    x = (x * x + c) % n;
    y = (y * y + c) % n;
    y = (y * y + c) % n;
    d = gcd(Math.abs(x - y), n);
  }
  return d === n ? 1 : d;
}

/**
 * Quadratic Sieve: simplified version using Fermat + Pollard fallback.
 * Returns a non-trivial factor of n, or n if prime/failure.
 */
export function quadraticSieve(n: number): number {
  if (n <= 1) return n;
  if (isPrime(n)) return n;
  if (n % 2 === 0) return 2;

  // Try small factors first
  for (let p = 3; p <= Math.min(1000, isqrt(n)); p += 2) {
    if (n % p === 0) return p;
  }

  // Fermat's method (good for close factors)
  const f = fermat(n);
  if (f !== 1 && f !== n) return f;

  // Pollard's rho fallback
  let attempts = 0;
  while (attempts < 20) {
    const g = pollardRho(n);
    if (g !== 1 && g !== n) return g;
    attempts++;
  }
  return n; // give up
}

/** Full prime factorization using quadratic sieve recursively */
export function factorize(n: number): number[] {
  if (n <= 1) return [];
  if (isPrime(n)) return [n];
  const f = quadraticSieve(n);
  if (f === n) return [n]; // couldn't factor
  return [...factorize(f), ...factorize(Math.floor(n / f))];
}
