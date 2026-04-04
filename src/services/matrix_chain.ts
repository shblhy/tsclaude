export interface MatrixChainResult {
  minOps: number;
  parenthesization: string;
}

function buildParenthesization(
  split: number[][],
  dims: number[],
  i: number,
  j: number
): string {
  if (i === j) return `M${i + 1}(${dims[i]}x${dims[i + 1]})`;
  const k = split[i][j];
  const left = buildParenthesization(split, dims, i, k);
  const right = buildParenthesization(split, dims, k + 1, j);
  return `(${left} x ${right})`;
}

export function matrixChainOrder(dims: number[]): MatrixChainResult {
  const n = dims.length - 1;
  if (n < 1) throw new Error('Need at least 2 dimension values for at least one matrix');

  const dp: number[][] = Array.from({ length: n }, () => new Array(n).fill(0));
  const split: number[][] = Array.from({ length: n }, () => new Array(n).fill(0));

  for (let length = 2; length <= n; length++) {
    for (let i = 0; i <= n - length; i++) {
      const j = i + length - 1;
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

  return {
    minOps: dp[0][n - 1],
    parenthesization: buildParenthesization(split, dims, 0, n - 1),
  };
}
