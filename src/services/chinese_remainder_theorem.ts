/**
 * Extended Euclidean Algorithm
 * Returns { g, x, y } such that a*x + b*y = g = gcd(a, b)
 */
export function extendedGcd(a: number, b: number): { g: number; x: number; y: number } {
  if (b === 0) return { g: a, x: 1, y: 0 };
  const { g, x, y } = extendedGcd(b, a % b);
  return { g, x: y, y: x - Math.floor(a / b) * y };
}

function extendedGcdBig(a: bigint, b: bigint): { g: bigint; x: bigint; y: bigint } {
  if (b === 0n) return { g: a, x: 1n, y: 0n };
  const { g, x, y } = extendedGcdBig(b, a % b);
  return { g, x: y, y: x - (a / b) * y };
}

/**
 * Chinese Remainder Theorem
 * Given arrays of remainders (r) and moduli (m), find x such that:
 *   x ≡ r[i] (mod m[i]) for all i
 * Returns the smallest non-negative solution, or null if no solution exists.
 */
export function chineseRemainderTheorem(remainders: number[], moduli: number[]): bigint | null {
  if (remainders.length !== moduli.length || remainders.length === 0) return null;

  let r = BigInt(remainders[0]);
  let m = BigInt(moduli[0]);

  for (let i = 1; i < remainders.length; i++) {
    const ri = BigInt(remainders[i]);
    const mi = BigInt(moduli[i]);

    // Solve: r + m*t ≡ ri (mod mi)
    // m*t ≡ (ri - r) (mod mi)
    const { g, x } = extendedGcdBig(m, mi);
    const diff = ((ri - r) % mi + mi) % mi;

    if (diff % g !== 0n) return null; // No solution

    const newM = m / g * mi;
    const t = (diff / g * x) % (mi / g);
    r = ((r + m * t) % newM + newM) % newM;
    m = newM;
  }

  return r;
}
