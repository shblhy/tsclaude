/**
 * Ternary Search: find minimum or maximum of a unimodal function on an interval.
 * Divides search range into thirds, eliminating one third per iteration.
 * Time: O(log₃(range/eps)) for continuous, O(log₃(n)) for discrete
 *
 * Requires strictly unimodal function (single peak or valley).
 */

/**
 * Find x in [lo, hi] that minimizes f(x) for a unimodal (convex) function.
 * Returns the x value, not f(x).
 */
export function ternarySearchMin(
  f: (x: number) => number,
  lo: number,
  hi: number,
  eps = 1e-9,
  maxIter = 200
): number {
  for (let i = 0; i < maxIter && hi - lo > eps; i++) {
    const m1 = lo + (hi - lo) / 3;
    const m2 = hi - (hi - lo) / 3;
    if (f(m1) < f(m2)) {
      hi = m2;
    } else {
      lo = m1;
    }
  }
  return (lo + hi) / 2;
}

/**
 * Find x in [lo, hi] that maximizes f(x) for a unimodal (concave) function.
 */
export function ternarySearchMax(
  f: (x: number) => number,
  lo: number,
  hi: number,
  eps = 1e-9,
  maxIter = 200
): number {
  for (let i = 0; i < maxIter && hi - lo > eps; i++) {
    const m1 = lo + (hi - lo) / 3;
    const m2 = hi - (hi - lo) / 3;
    if (f(m1) > f(m2)) {
      hi = m2;
    } else {
      lo = m1;
    }
  }
  return (lo + hi) / 2;
}

/**
 * Discrete ternary search: find integer x in [lo, hi] that minimizes f(x)
 * for a unimodal discrete function.
 */
export function ternarySearchMinDiscrete(
  f: (x: number) => number,
  lo: number,
  hi: number
): number {
  while (hi - lo > 2) {
    const m1 = Math.floor(lo + (hi - lo) / 3);
    const m2 = Math.ceil(hi - (hi - lo) / 3);
    if (f(m1) < f(m2)) {
      hi = m2;
    } else {
      lo = m1;
    }
  }
  // Check remaining candidates
  let best = lo;
  let bestVal = f(lo);
  for (let x = lo + 1; x <= hi; x++) {
    const v = f(x);
    if (v < bestVal) { bestVal = v; best = x; }
  }
  return best;
}

/**
 * Discrete ternary search: find integer x in [lo, hi] that maximizes f(x).
 */
export function ternarySearchMaxDiscrete(
  f: (x: number) => number,
  lo: number,
  hi: number
): number {
  while (hi - lo > 2) {
    const m1 = Math.floor(lo + (hi - lo) / 3);
    const m2 = Math.ceil(hi - (hi - lo) / 3);
    if (f(m1) > f(m2)) {
      hi = m2;
    } else {
      lo = m1;
    }
  }
  let best = lo;
  let bestVal = f(lo);
  for (let x = lo + 1; x <= hi; x++) {
    const v = f(x);
    if (v > bestVal) { bestVal = v; best = x; }
  }
  return best;
}
