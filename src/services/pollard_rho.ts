/** Pollard's Rho algorithm for integer factorization using BigInt */

function gcd(a: bigint, b: bigint): bigint {
  while (b) { [a, b] = [b, a % b]; }
  return a < 0n ? -a : a;
}

function modpow(base: bigint, exp: bigint, mod: bigint): bigint {
  let result = 1n;
  base = ((base % mod) + mod) % mod;
  while (exp > 0n) {
    if (exp & 1n) result = result * base % mod;
    base = base * base % mod;
    exp >>= 1n;
  }
  return result;
}

/** Miller-Rabin primality test */
function isPrime(n: bigint): boolean {
  if (n < 2n) return false;
  if (n === 2n || n === 3n || n === 5n || n === 7n) return true;
  if (n % 2n === 0n) return false;
  let d = n - 1n, r = 0n;
  while (d % 2n === 0n) { d /= 2n; r++; }
  for (const a of [2n, 3n, 5n, 7n, 11n, 13n, 17n, 19n, 23n, 29n, 31n, 37n]) {
    if (a >= n) continue;
    let x = modpow(a, d, n);
    if (x === 1n || x === n - 1n) continue;
    let composite = true;
    for (let i = 1n; i < r; i++) {
      x = x * x % n;
      if (x === n - 1n) { composite = false; break; }
    }
    if (composite) return false;
  }
  return true;
}

/** Brent's improvement of Pollard's rho - returns a non-trivial factor */
export function pollardRho(n: bigint): bigint {
  if (n % 2n === 0n) return 2n;
  let x = 2n, y = 2n, c = 1n, d = 1n;
  while (d === 1n) {
    x = (x * x + c) % n;
    y = (y * y + c) % n;
    y = (y * y + c) % n;
    d = gcd(x > y ? x - y : y - x, n);
  }
  if (d !== n) return d;
  // Retry with different c
  for (let c2 = 2n; c2 < 20n; c2++) {
    let x2 = 2n, y2 = 2n, d2 = 1n;
    while (d2 === 1n) {
      x2 = (x2 * x2 + c2) % n;
      y2 = (y2 * y2 + c2) % n;
      y2 = (y2 * y2 + c2) % n;
      d2 = gcd(x2 > y2 ? x2 - y2 : y2 - x2, n);
    }
    if (d2 !== n) return d2;
  }
  return n;
}

/** Complete factorization using Pollard's rho + trial division for small factors */
export function factorize(n: bigint): bigint[] {
  if (n <= 1n) return [];
  if (isPrime(n)) return [n];
  // Trial division for small factors
  for (const p of [2n, 3n, 5n, 7n, 11n, 13n]) {
    if (n % p === 0n) {
      return [...factorize(p), ...factorize(n / p)];
    }
  }
  const f = pollardRho(n);
  return [...factorize(f), ...factorize(n / f)];
}
