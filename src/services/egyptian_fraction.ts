/**
 * Egyptian Fraction Decomposition
 *
 * Expresses a rational number p/q as a sum of distinct unit fractions:
 *   p/q = 1/d1 + 1/d2 + ... + 1/dk  (d1 < d2 < ... < dk)
 *
 * Uses the Fibonacci-Sylvester (greedy) algorithm:
 *   At each step, take the largest unit fraction ≤ remaining value.
 */

function gcd(a: bigint, b: bigint): bigint {
  while (b) [a, b] = [b, a % b];
  return a;
}

/**
 * Returns an array of denominators d_i such that p/q = sum 1/d_i.
 * Denominators are strictly increasing (Fibonacci-Sylvester greedy).
 */
export function egyptianFraction(p: number, q: number): bigint[] {
  const result: bigint[] = [];
  let num = BigInt(p);
  let den = BigInt(q);
  // Reduce
  const g0 = gcd(num, den);
  num /= g0; den /= g0;

  while (num > 0n) {
    if (num === 1n) {
      result.push(den);
      break;
    }
    // Ceiling of den/num
    const d = (den + num - 1n) / num;
    result.push(d);
    // Subtract 1/d: num/den - 1/d = (num*d - den) / (den*d)
    const newNum = num * d - den;
    const newDen = den * d;
    const g = gcd(newNum, newDen);
    num = newNum / g;
    den = newDen / g;
  }
  return result;
}

/** Alias kept for compatibility. */
export const fibonacci = egyptianFraction;
