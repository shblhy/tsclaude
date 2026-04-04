/** Optimal Binary Search Tree (Knuth's O(n^2) DP).
 *  Given key search probabilities p[0..n-1], computes the BST
 *  that minimises total expected search cost. */
export interface OptimalBSTResult {
  cost: number;
  /** root[i][j] = optimal root index for keys i..j */
  root: number[][];
}

export function optimalBST(p: number[]): OptimalBSTResult {
  const n = p.length;
  // e[i][j] = expected cost for keys i..j (0-indexed)
  const e: number[][] = Array.from({ length: n + 1 }, () => new Array(n + 1).fill(0));
  // w[i][j] = sum of probabilities for keys i..j
  const w: number[][] = Array.from({ length: n + 1 }, () => new Array(n + 1).fill(0));
  const root: number[][] = Array.from({ length: n }, () => new Array(n).fill(0));

  // Base case: single keys
  for (let i = 0; i < n; i++) {
    e[i][i] = p[i];
    w[i][i] = p[i];
    root[i][i] = i;
  }

  // Fill by increasing chain length
  for (let len = 2; len <= n; len++) {
    for (let i = 0; i <= n - len; i++) {
      const j = i + len - 1;
      w[i][j] = w[i][j - 1] + p[j];
      e[i][j] = Infinity;
      // Knuth's optimization: root[i][j-1] <= r <= root[i+1][j]
      const lo = len === 2 ? i : root[i][j - 1];
      const hi = len === 2 ? j : root[i + 1][j];
      for (let r = lo; r <= hi; r++) {
        const left = r > i ? e[i][r - 1] : 0;
        const right = r < j ? e[r + 1][j] : 0;
        const cost = left + right + w[i][j];
        if (cost < e[i][j]) {
          e[i][j] = cost;
          root[i][j] = r;
        }
      }
    }
  }

  return { cost: e[0][n - 1], root };
}
