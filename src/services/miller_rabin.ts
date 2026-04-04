/**
 * Miller-Rabin primality test
 * Deterministic for n < 3.2 * 10^18 using specific witnesses
 */

function mulmod(a: bigint, b: bigint, m: bigint): bigint {
  return (a * b) % m;
}

function powmod(base: bigint, exp: bigint, mod: bigint): bigint {
  let result = 1n;
  base = base % mod;
  while (exp > 0n) {
    if (exp & 1n) result = mulmod(result, base, mod);
    base = mulmod(base, base, mod);
    exp >>= 1n;
  }
  return result;
}

function millerTest(n: bigint, a: bigint): boolean {
  if (n % a === 0n) return n === a;

  // Write n-1 as 2^r * d
  let d = n - 1n;
  let r = 0n;
  while (d % 2n === 0n) {
    d /= 2n;
    r++;
  }

  let x = powmod(a, d, n);
  if (x === 1n || x === n - 1n) return true;

  for (let i = 0n; i < r - 1n; i++) {
    x = mulmod(x, x, n);
    if (x === n - 1n) return true;
  }

  return false;
}

/**
 * Deterministic Miller-Rabin for BigInt
 * Uses witnesses sufficient for n < 3.3 * 10^24
 */
export function millerRabin(n: bigint): boolean {
  if (n < 2n) return false;
  if (n === 2n || n === 3n || n === 5n || n === 7n) return true;
  if (n % 2n === 0n || n % 3n === 0n || n % 5n === 0n) return false;

  // Deterministic witnesses for n < 3,215,031,751 if first 4 primes used
  // For n < 3.3*10^24, use these 12 witnesses
  const witnesses = [2n, 3n, 5n, 7n, 11n, 13n, 17n, 19n, 23n, 29n, 31n, 37n];

  for (const a of witnesses) {
    if (a >= n) continue;
    if (!millerTest(n, a)) return false;
  }

  return true;
}

/**
 * Check if a number (number type) is prime using Miller-Rabin
 */
export function isPrime(n: number): boolean {
  if (n < 2) return false;
  return millerRabin(BigInt(n));
}
