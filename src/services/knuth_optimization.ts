interface OBSTResult {
  cost: number;
  root: number[][];
}

export function optimalBST(p: number[], q: number[]): OBSTResult {
  const n = p.length;
  // e[i][j] = expected cost of optimal BST with keys i..j
  // w[i][j] = sum of probabilities from i to j
  const e: number[][] = Array.from({ length: n + 2 }, () => new Array(n + 1).fill(0));
  const w: number[][] = Array.from({ length: n + 2 }, () => new Array(n + 1).fill(0));
  const root: number[][] = Array.from({ length: n + 1 }, () => new Array(n + 1).fill(0));

  for (let i = 1; i <= n + 1; i++) {
    e[i][i - 1] = q[i - 1];
    w[i][i - 1] = q[i - 1];
  }

  for (let l = 1; l <= n; l++) {
    for (let i = 1; i <= n - l + 1; i++) {
      const j = i + l - 1;
      e[i][j] = Infinity;
      w[i][j] = w[i][j - 1] + p[j - 1] + q[j];

      const lo = root[i][j - 1] > i - 1 ? root[i][j - 1] : i;
      const hi = j < n && root[i + 1][j] > 0 ? root[i + 1][j] : j;

      for (let r = lo; r <= hi; r++) {
        const t = e[i][r - 1] + e[r + 1][j] + w[i][j];
        if (t < e[i][j]) {
          e[i][j] = t;
          root[i][j] = r;
        }
      }
    }
  }

  return { cost: e[1][n], root };
}
