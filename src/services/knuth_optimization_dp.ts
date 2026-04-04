// Knuth's optimization for DP: when cost function satisfies quadrangle inequality
// Reduces O(n^3) DP to O(n^2) for optimal BST and similar problems

/**
 * Optimal BST cost: given frequencies, find minimum cost binary search tree.
 * Uses Knuth's optimization: O(n^2) instead of naive O(n^3).
 */
export function optimalBSTCost(frequencies: number[]): number {
  const n = frequencies.length;
  // prefix sums for range sum queries
  const prefix = new Array(n + 1).fill(0);
  for (let i = 0; i < n; i++) prefix[i + 1] = prefix[i] + frequencies[i];
  const rangeSum = (i: number, j: number) => prefix[j + 1] - prefix[i];

  // dp[i][j] = min cost for keys i..j
  const dp: number[][] = Array.from({ length: n }, () => new Array(n).fill(0));
  // root[i][j] = optimal root for keys i..j
  const root: number[][] = Array.from({ length: n }, () => new Array(n).fill(0));

  for (let i = 0; i < n; i++) {
    dp[i][i] = frequencies[i];
    root[i][i] = i;
  }

  for (let len = 2; len <= n; len++) {
    for (let i = 0; i <= n - len; i++) {
      const j = i + len - 1;
      dp[i][j] = Infinity;
      const lo = root[i][j - 1] ?? i;
      const hi = j < n - 1 ? (root[i + 1][j] ?? j) : j;
      for (let r = lo; r <= hi; r++) {
        const left = r > i ? dp[i][r - 1] : 0;
        const right = r < j ? dp[r + 1][j] : 0;
        const cost = left + right + rangeSum(i, j);
        if (cost < dp[i][j]) {
          dp[i][j] = cost;
          root[i][j] = r;
        }
      }
    }
  }

  return dp[0][n - 1];
}

/**
 * General Knuth optimization for interval DP:
 * Given cost matrix C[i][j], find dp[i][j] = min over i < k <= j of dp[i][k-1] + dp[k][j] + C[i][j]
 * Requires quadrangle inequality: C[a][c] + C[b][d] <= C[a][d] + C[b][c] for a<=b<=c<=d
 */
export function knuthIntervalDP(n: number, cost: (i: number, j: number) => number): {
  dp: number[][];
  split: number[][];
} {
  const dp: number[][] = Array.from({ length: n }, () => new Array(n).fill(Infinity));
  const split: number[][] = Array.from({ length: n }, () => new Array(n).fill(0));

  for (let i = 0; i < n; i++) {
    dp[i][i] = 0;
    split[i][i] = i;
  }

  for (let len = 2; len <= n; len++) {
    for (let i = 0; i <= n - len; i++) {
      const j = i + len - 1;
      const lo = split[i][j - 1];
      const hi = j > 0 ? split[i + 1][j] : j;
      for (let k = lo; k <= Math.min(hi, j); k++) {
        const val = dp[i][k] + dp[k][j] + cost(i, j);
        if (val < dp[i][j]) {
          dp[i][j] = val;
          split[i][j] = k;
        }
      }
    }
  }

  return { dp, split };
}

/** Matrix chain multiplication: find minimum number of scalar multiplications */
export function matrixChainOrder(dims: number[]): number {
  const n = dims.length - 1; // number of matrices
  const dp: number[][] = Array.from({ length: n }, () => new Array(n).fill(0));

  for (let len = 2; len <= n; len++) {
    for (let i = 0; i <= n - len; i++) {
      const j = i + len - 1;
      dp[i][j] = Infinity;
      for (let k = i; k < j; k++) {
        const cost = dp[i][k] + dp[k + 1][j] + dims[i] * dims[k + 1] * dims[j + 1];
        if (cost < dp[i][j]) dp[i][j] = cost;
      }
    }
  }

  return dp[0][n - 1];
}
