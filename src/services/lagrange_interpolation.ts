/**
 * Lagrange Polynomial Interpolation and Newton's Divided Differences.
 * Given n+1 data points (x0,y0),...,(xn,yn), find the unique polynomial
 * of degree ≤ n passing through all points.
 *
 * Lagrange form: P(x) = Σ yi * Li(x)  where Li(x) = Π_{j≠i} (x-xj)/(xi-xj)
 * Newton form: uses divided differences for incremental evaluation
 *
 * Time: O(n^2)  Space: O(n)
 */

/**
 * Evaluate the Lagrange interpolating polynomial at x.
 * @param xs - distinct sample x-values
 * @param ys - corresponding y-values
 * @param x  - point to evaluate at
 */
export function lagrangeInterpolate(
  xs: number[],
  ys: number[],
  x: number
): number {
  const n = xs.length;
  let result = 0;
  for (let i = 0; i < n; i++) {
    let li = ys[i];
    for (let j = 0; j < n; j++) {
      if (j !== i) {
        li *= (x - xs[j]) / (xs[i] - xs[j]);
      }
    }
    result += li;
  }
  return result;
}

/**
 * Returns a reusable evaluator function for the Lagrange polynomial.
 * Slightly more efficient when evaluating at many points.
 */
export function lagrangePolynomial(
  xs: number[],
  ys: number[]
): (x: number) => number {
  const n = xs.length;
  // Precompute barycentric weights wi = 1 / Π_{j≠i}(xi - xj)
  const w = new Array(n).fill(1);
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      if (j !== i) w[i] *= xs[i] - xs[j];
    }
    w[i] = 1 / w[i];
  }

  return (x: number): number => {
    // Check if x is one of the nodes
    for (let i = 0; i < n; i++) {
      if (x === xs[i]) return ys[i];
    }
    // Barycentric form: P(x) = [Σ wi*yi/(x-xi)] / [Σ wi/(x-xi)]
    let num = 0;
    let den = 0;
    for (let i = 0; i < n; i++) {
      const t = w[i] / (x - xs[i]);
      num += t * ys[i];
      den += t;
    }
    return num / den;
  };
}

/**
 * Newton's divided differences interpolation.
 * Builds the divided difference table and evaluates using Horner's method.
 * Numerically equivalent to Lagrange but structured differently.
 */
export function newtonInterpolate(
  xs: number[],
  ys: number[],
  x: number
): number {
  const n = xs.length;
  // Build divided difference table
  const d = [...ys];
  for (let j = 1; j < n; j++) {
    for (let i = n - 1; i >= j; i--) {
      d[i] = (d[i] - d[i - 1]) / (xs[i] - xs[i - j]);
    }
  }
  // Evaluate using Horner's method (nested multiplication)
  let result = d[n - 1];
  for (let i = n - 2; i >= 0; i--) {
    result = result * (x - xs[i]) + d[i];
  }
  return result;
}
