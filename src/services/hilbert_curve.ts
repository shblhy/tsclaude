/**
 * Hilbert Curve - space-filling curve for 2D locality-preserving indexing
 * Converts between 1D Hilbert index and 2D coordinates
 */

export interface Point2D {
  x: number;
  y: number;
}

/**
 * Convert Hilbert curve distance d to (x, y) for grid of size n x n
 * n must be a power of 2
 */
export function hilbertD2XY(n: number, d: number): Point2D {
  let x = 0, y = 0;
  for (let s = 1; s < n; s *= 2) {
    const rx = 1 & (d >> 1);
    const ry = 1 & (d ^ rx);
    if (ry === 0) {
      if (rx === 1) {
        x = s - 1 - x;
        y = s - 1 - y;
      }
      [x, y] = [y, x];
    }
    x += s * rx;
    y += s * ry;
    d >>= 2;
  }
  return { x, y };
}

/**
 * Convert (x, y) to Hilbert curve distance d for grid of size n x n
 * n must be a power of 2
 */
export function hilbertXY2D(n: number, x: number, y: number): number {
  let d = 0;
  for (let s = n >> 1; s > 0; s >>= 1) {
    const rx = (x & s) > 0 ? 1 : 0;
    const ry = (y & s) > 0 ? 1 : 0;
    d += s * s * ((3 * rx) ^ ry);
    // rotate
    if (ry === 0) {
      if (rx === 1) {
        x = s - 1 - x;
        y = s - 1 - y;
      }
      [x, y] = [y, x];
    }
  }
  return d;
}

/**
 * Generate all points of the Hilbert curve for grid of size n x n in order
 */
export function hilbertCurvePoints(n: number): Point2D[] {
  const total = n * n;
  const points: Point2D[] = [];
  for (let d = 0; d < total; d++) {
    points.push(hilbertD2XY(n, d));
  }
  return points;
}
