/**
 * Matrix Chain Multiplication - DP O(n^3)
 * Finds optimal parenthesization to minimize scalar multiplications.
 */
export function matrixChainOrder(dims: number[]): { minOps: number; dp: number[][]; split: number[][] } {
  const n = dims.length - 1; // number of matrices
  const dp: number[][] = Array.from({ length: n }, () => new Array(n).fill(0));
  const split: number[][] = Array.from({ length: n }, () => new Array(n).fill(0));

  // chain length from 2 to n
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

  return { minOps: dp[0][n - 1], dp, split };
}

export function printOptimalParens(split: number[][], i: number, j: number): string {
  if (i === j) return `A${i + 1}`;
  const k = split[i][j];
  const left = printOptimalParens(split, i, k);
  const right = printOptimalParens(split, k + 1, j);
  return `(${left} x ${right})`;
}
