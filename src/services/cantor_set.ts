/**
 * Cantor Set - classic fractal constructed by repeatedly removing middle thirds
 * Fractal dimension = log(2)/log(3) ≈ 0.631
 */

export type Interval = [number, number];

/**
 * Generate intervals of the Cantor set at given depth
 * Starts with [0,1], removes middle third at each step
 */
export function cantorSetIntervals(depth: number): Interval[] {
  let intervals: Interval[] = [[0, 1]];
  for (let d = 0; d < depth; d++) {
    const next: Interval[] = [];
    for (const [lo, hi] of intervals) {
      const third = (hi - lo) / 3;
      next.push([lo, lo + third]);
      next.push([lo + 2 * third, hi]);
    }
    intervals = next;
  }
  return intervals;
}

/**
 * Returns the fractal (Hausdorff) dimension of the Cantor set
 */
export function cantorSetDepth(): number {
  return Math.log(2) / Math.log(3);
}

/**
 * Test if a point x in [0,1] is in the Cantor set
 * A point is in the Cantor set iff its base-3 representation has no digit 1
 */
export function isCantorPoint(x: number, maxIter = 52): boolean {
  // Convert to base 3 and check for digit 1
  let val = x;
  for (let i = 0; i < maxIter; i++) {
    val *= 3;
    const digit = Math.floor(val);
    if (digit === 1) return false;
    val -= digit % 2 === 0 ? 0 : digit; // keep fractional part relative to 0 or 1
    val = val - Math.floor(val); // fractional part
  }
  return true;
}

/**
 * Compute the Cantor function (devil's staircase) at x in [0,1]
 * The function is constant on removed intervals and rises on the Cantor set
 */
export function cantorFunction(x: number, maxIter = 40): number {
  let lo = 0, hi = 1;
  let result = 0;
  let step = 0.5;

  for (let i = 0; i < maxIter; i++) {
    const mid1 = lo + (hi - lo) / 3;
    const mid2 = lo + 2 * (hi - lo) / 3;

    if (x < mid1) {
      hi = mid1;
    } else if (x > mid2) {
      result += step;
      lo = mid2;
    } else {
      // In the removed middle third - function is constant
      result += step;
      break;
    }
    step /= 2;
  }
  return result;
}
