/**
 * Extended Euclidean Algorithm
 *
 * Computes gcd(a,b) and Bezout coefficients x,y such that ax + by = gcd(a,b).
 */

export interface BezoutResult {
  g: number;
  x: number;
  y: number;
}

export function gcd(a: number, b: number): number {
  while (b !== 0) {
    [a, b] = [b, a % b];
  }
  return Math.abs(a);
}

export function lcm(a: number, b: number): number {
  return Math.abs(a / gcd(a, b)) * Math.abs(b);
}

/** Returns { g, x, y } where a*x + b*y = g = gcd(a,b) */
export function extendedGcd(a: number, b: number): BezoutResult {
  if (b === 0) return { g: a, x: 1, y: 0 };
  const { g, x: x1, y: y1 } = extendedGcd(b, a % b);
  return { g, x: y1, y: x1 - Math.floor(a / b) * y1 };
}

/**
 * Modular inverse of a mod m.
 * Returns null if gcd(a,m) !== 1.
 */
export function modInverseExt(a: number, m: number): number | null {
  const { g, x } = extendedGcd(((a % m) + m) % m, m);
  if (g !== 1) return null;
  return ((x % m) + m) % m;
}

export interface DiophantineSolution {
  x: number;
  y: number;
}

/**
 * Solves ax + by = c in integers.
 * Returns one particular solution or null if no solution exists.
 */
export function linearDiophantine(
  a: number,
  b: number,
  c: number
): DiophantineSolution | null {
  const { g, x: x0, y: y0 } = extendedGcd(a, b);
  if (c % g !== 0) return null;
  const scale = c / g;
  return { x: x0 * scale, y: y0 * scale };
}
