/** Segmented Least Squares: DP to partition points into segments minimizing total error + penalty */

export interface Regression {
  slope: number;
  intercept: number;
  error: number; // sum of squared residuals
}

export interface Segment {
  start: number;  // inclusive index into points array
  end: number;    // inclusive index
  slope: number;
  intercept: number;
}

/** Compute least-squares linear regression for a subset of points */
export function linearRegression(points: [number, number][]): Regression {
  const n = points.length;
  if (n === 0) return { slope: 0, intercept: 0, error: 0 };
  if (n === 1) return { slope: 0, intercept: points[0][1], error: 0 };

  let sumX = 0, sumY = 0, sumXY = 0, sumX2 = 0;
  for (const [x, y] of points) {
    sumX += x; sumY += y; sumXY += x * y; sumX2 += x * x;
  }
  const denom = n * sumX2 - sumX * sumX;
  const slope = denom !== 0 ? (n * sumXY - sumX * sumY) / denom : 0;
  const intercept = (sumY - slope * sumX) / n;

  let error = 0;
  for (const [x, y] of points) {
    const diff = y - (slope * x + intercept);
    error += diff * diff;
  }
  return { slope, intercept, error };
}

/**
 * Segmented Least Squares DP.
 * Minimizes: sum of segment errors + penalty * (number of segments)
 * Returns optimal segments and total cost.
 */
export function segmentedLeastSquares(
  points: [number, number][],
  penalty: number
): { segments: Segment[]; totalCost: number } {
  const n = points.length;
  if (n === 0) return { segments: [], totalCost: 0 };

  // Precompute regression errors for all (i,j) pairs
  const err: number[][] = Array.from({ length: n }, () => new Array(n).fill(0));
  for (let i = 0; i < n; i++) {
    for (let j = i; j < n; j++) {
      const { error } = linearRegression(points.slice(i, j + 1));
      err[i][j] = error;
    }
  }

  // dp[j] = minimum cost to fit points[0..j]
  const dp = new Array(n).fill(Infinity);
  const split = new Array(n).fill(0); // split[j] = best start of last segment

  for (let j = 0; j < n; j++) {
    for (let i = 0; i <= j; i++) {
      const cost = err[i][j] + penalty + (i > 0 ? dp[i - 1] : 0);
      if (cost < dp[j]) {
        dp[j] = cost;
        split[j] = i;
      }
    }
  }

  // Reconstruct segments
  const segments: Segment[] = [];
  let j = n - 1;
  while (j >= 0) {
    const i = split[j];
    const { slope, intercept } = linearRegression(points.slice(i, j + 1));
    segments.unshift({ start: i, end: j, slope, intercept });
    j = i - 1;
  }

  return { segments, totalCost: dp[n - 1] };
}
