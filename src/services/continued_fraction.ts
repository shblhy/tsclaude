/**
 * Continued Fractions
 *
 * Provides utilities for working with continued fraction representations:
 *   [a0; a1, a2, ...] represents a0 + 1/(a1 + 1/(a2 + ...))
 *
 * - toContinuedFraction(n, d): Euclidean-algorithm decomposition of n/d.
 * - fromContinuedFraction(coeffs): reconstruct the rational p/q.
 * - convergents(coeffs): list of convergent fractions [p_k, q_k].
 * - sqrtContinuedFraction(n): periodic CF for sqrt(n) (n non-perfect-square).
 */

/** Returns the continued fraction coefficients [a0, a1, ...] for n/d. */
export function toContinuedFraction(n: number, d: number): number[] {
  const result: number[] = [];
  while (d !== 0) {
    result.push(Math.floor(n / d));
    [n, d] = [d, n % d];
  }
  return result;
}

/** Reconstructs the fraction [numerator, denominator] from CF coefficients. */
export function fromContinuedFraction(coeffs: number[]): [number, number] {
  if (coeffs.length === 0) return [0, 1];
  let n = 1;
  let d = 0;
  for (let i = coeffs.length - 1; i >= 0; i--) {
    [n, d] = [coeffs[i] * n + d, n];
  }
  return [n, d];
}

/** Returns all convergents [p_k, q_k] for the given CF coefficients. */
export function convergents(coeffs: number[]): [number, number][] {
  const result: [number, number][] = [];
  let p_prev = 1, p_curr = coeffs[0];
  let q_prev = 0, q_curr = 1;
  result.push([p_curr, q_curr]);
  for (let i = 1; i < coeffs.length; i++) {
    const a = coeffs[i];
    const p_next = a * p_curr + p_prev;
    const q_next = a * q_curr + q_prev;
    result.push([p_next, q_next]);
    p_prev = p_curr; p_curr = p_next;
    q_prev = q_curr; q_curr = q_next;
  }
  return result;
}

/**
 * Returns the continued fraction for sqrt(n) where n is not a perfect square.
 * Result: { a0: integer part, period: repeating block }
 * Uses the standard algorithm based on (P + sqrt(n)) / Q.
 */
export function sqrtContinuedFraction(n: number): { a0: number; period: number[] } {
  const a0 = Math.floor(Math.sqrt(n));
  if (a0 * a0 === n) throw new Error(`${n} is a perfect square`);
  const period: number[] = [];
  let m = 0, d = 1, a = a0;
  do {
    m = d * a - m;
    d = (n - m * m) / d;
    a = Math.floor((a0 + m) / d);
    period.push(a);
  } while (a !== 2 * a0);
  return { a0, period };
}
