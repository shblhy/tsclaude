/**
 * Interval DP patterns: matrix chain multiplication, optimal BST, burst balloons.
 * General interval DP framework with O(n^3) time complexity.
 */

/** Matrix chain order result */
export interface ChainResult {
  cost: number;
  split: number[][];
}

/**
 * Matrix Chain Multiplication: find optimal parenthesization.
 * @param dims Array of dimensions where matrix i is dims[i] x dims[i+1]
 */
export function matrixChainOrder(dims: number[]): ChainResult {
  const n = dims.length - 1; // number of matrices
  if (n <= 0) return { cost: 0, split: [] };

  const dp: number[][] = Array.from({ length: n }, () => new Array(n).fill(0));
  const split: number[][] = Array.from({ length: n }, () => new Array(n).fill(0));

  // len is chain length
  for (let len = 2; len <= n; len++) {
    for (let i = 0; i <= n - len; i++) {
      const j = i + len - 1;
      dp[i][j] = Infinity;
      for (let k = i; k < j; k++) {
        const cost = dp[i][k] + dp[k + 1][j] + dims[i] * dims[k + 1] * dims[j + 1];
        if (cost < dp[i][j]) {
          dp[i][j] = cost;
          split[i][j] = k;
        }
      }
    }
  }

  return { cost: dp[0][n - 1], split };
}

/**
 * Optimal Binary Search Tree.
 * @param probs Search probabilities for n keys (1-indexed, probs[0] is dummy)
 */
export function optimalBST(probs: number[]): number {
  const n = probs.length - 1; // number of real keys
  const dp: number[][] = Array.from({ length: n + 2 }, () => new Array(n + 2).fill(0));
  const w: number[][] = Array.from({ length: n + 2 }, () => new Array(n + 2).fill(0));

  // Initialize weights for single keys
  for (let i = 1; i <= n; i++) {
    w[i][i] = probs[i];
    dp[i][i] = probs[i];
  }

  for (let len = 2; len <= n; len++) {
    for (let i = 1; i <= n - len + 1; i++) {
      const j = i + len - 1;
      w[i][j] = w[i][j - 1] + probs[j];
      dp[i][j] = Infinity;
      for (let r = i; r <= j; r++) {
        const left = r > i ? dp[i][r - 1] : 0;
        const right = r < j ? dp[r + 1][j] : 0;
        const cost = left + right + w[i][j];
        if (cost < dp[i][j]) {
          dp[i][j] = cost;
        }
      }
    }
  }

  return dp[1][n];
}

/**
 * Burst Balloons (LeetCode 312).
 * Find max coins by bursting balloons in optimal order.
 * dp[i][j] = max coins from bursting all balloons between i and j (exclusive).
 */
export function burstBalloons(nums: number[]): number {
  const n = nums.length;
  // Add boundary balloons of value 1
  const balloons = [1, ...nums, 1];
  const m = balloons.length;

  // dp[i][j] = max coins bursting all balloons in open interval (i, j)
  const dp: number[][] = Array.from({ length: m }, () => new Array(m).fill(0));

  for (let len = 2; len < m; len++) {
    for (let left = 0; left < m - len; left++) {
      const right = left + len;
      for (let k = left + 1; k < right; k++) {
        const coins =
          balloons[left] * balloons[k] * balloons[right] + dp[left][k] + dp[k][right];
        if (coins > dp[left][right]) {
          dp[left][right] = coins;
        }
      }
    }
  }

  return dp[0][m - 1];
}

/**
 * Generic interval DP framework.
 * @param n Problem size
 * @param base Base case: value for single element [i, i]
 * @param combine Combine left and right subproblem values
 * @param better Select better of two values (e.g., Math.min or Math.max)
 */
export function intervalDp<T>(
  n: number,
  base: (i: number, j: number) => T,
  combine: (left: T, right: T, i: number, k: number, j: number) => T,
  better: (a: T, b: T) => T
): T[][] {
  const dp: T[][] = Array.from({ length: n }, (_, i) =>
    Array.from({ length: n }, (__, j) => base(i, j))
  );

  for (let len = 2; len <= n; len++) {
    for (let i = 0; i <= n - len; i++) {
      const j = i + len - 1;
      let best = dp[i][j]; // start with base value
      for (let k = i; k < j; k++) {
        const candidate = combine(dp[i][k], dp[k + 1][j], i, k, j);
        best = better(best, candidate);
      }
      dp[i][j] = best;
    }
  }

  return dp;
}
