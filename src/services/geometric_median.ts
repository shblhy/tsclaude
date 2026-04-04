// Geometric Median (L1 median, Fermat-Weber point)
// Point minimizing sum of Euclidean distances to all input points
// Computed via Weiszfeld's iterative algorithm (gradient descent on L1)
// Converges for non-degenerate cases; handles special case when iterate hits a data point

type Point2D = [number, number];

/**
 * Compute geometric median of unweighted points via Weiszfeld's algorithm.
 */
export function geometricMedian(
  points: number[][],
  maxIter = 1000,
  tol = 1e-8,
): Point2D {
  if (points.length === 0) return [0, 0];
  if (points.length === 1) return [points[0][0], points[0][1]];

  // Initialize at centroid
  let x = points.reduce((s, p) => s + p[0], 0) / points.length;
  let y = points.reduce((s, p) => s + p[1], 0) / points.length;

  for (let iter = 0; iter < maxIter; iter++) {
    let numX = 0, numY = 0, denom = 0;

    for (const p of points) {
      const dx = x - p[0];
      const dy = y - p[1];
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < 1e-10) continue; // skip if coincident with data point
      const w = 1 / dist;
      numX += p[0] * w;
      numY += p[1] * w;
      denom += w;
    }

    if (denom < 1e-12) break;

    const nx = numX / denom;
    const ny = numY / denom;

    const dx = nx - x, dy = ny - y;
    if (Math.sqrt(dx * dx + dy * dy) < tol) {
      x = nx; y = ny;
      break;
    }
    x = nx; y = ny;
  }

  return [x, y];
}

export class GeometricMedianWeighted {
  private pts: number[][] = [];
  private weights: number[] = [];

  addPoint(p: number[], weight = 1): void {
    this.pts.push(p);
    this.weights.push(weight);
  }

  compute(maxIter = 1000, tol = 1e-8): Point2D {
    const { pts, weights } = this;
    if (pts.length === 0) return [0, 0];
    if (pts.length === 1) return [pts[0][0], pts[0][1]];

    let x = 0, y = 0, totalW = 0;
    for (let i = 0; i < pts.length; i++) {
      x += pts[i][0] * weights[i];
      y += pts[i][1] * weights[i];
      totalW += weights[i];
    }
    x /= totalW; y /= totalW;

    for (let iter = 0; iter < maxIter; iter++) {
      let numX = 0, numY = 0, denom = 0;

      for (let i = 0; i < pts.length; i++) {
        const dx = x - pts[i][0];
        const dy = y - pts[i][1];
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 1e-10) continue;
        const w = weights[i] / dist;
        numX += pts[i][0] * w;
        numY += pts[i][1] * w;
        denom += w;
      }

      if (denom < 1e-12) break;
      const nx = numX / denom, ny = numY / denom;
      const ddx = nx - x, ddy = ny - y;
      x = nx; y = ny;
      if (Math.sqrt(ddx * ddx + ddy * ddy) < tol) break;
    }

    return [x, y];
  }
}
