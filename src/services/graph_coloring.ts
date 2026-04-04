/**
 * Graph coloring algorithms.
 * greedyColoring: O(V + E) greedy approach (may not be optimal).
 * chromaticNumber: exact chromatic number via backtracking (exponential worst case).
 */

/** Greedy graph coloring. Returns color array (0-indexed colors). */
export function greedyColoring(n: number, edges: [number, number][]): number[] {
  const adj: number[][] = Array.from({ length: n }, () => []);
  for (const [u, v] of edges) {
    adj[u].push(v);
    adj[v].push(u);
  }

  const colors = new Array<number>(n).fill(-1);
  for (let v = 0; v < n; v++) {
    const used = new Set<number>();
    for (const u of adj[v]) {
      if (colors[u] >= 0) used.add(colors[u]);
    }
    let c = 0;
    while (used.has(c)) c++;
    colors[v] = c;
  }
  return colors;
}

/** Exact chromatic number via backtracking with pruning. */
export function chromaticNumber(n: number, edges: [number, number][]): number {
  if (edges.length === 0) return 1;

  const adj: boolean[][] = Array.from({ length: n }, () =>
    new Array<boolean>(n).fill(false)
  );
  for (const [u, v] of edges) {
    adj[u][v] = true;
    adj[v][u] = true;
  }

  const colors = new Array<number>(n).fill(-1);

  const canColor = (v: number, c: number): boolean => {
    for (let u = 0; u < n; u++) {
      if (adj[v][u] && colors[u] === c) return false;
    }
    return true;
  };

  const backtrack = (v: number, numColors: number): boolean => {
    if (v === n) return true;
    for (let c = 0; c < numColors; c++) {
      if (canColor(v, c)) {
        colors[v] = c;
        if (backtrack(v + 1, numColors)) return true;
        colors[v] = -1;
      }
    }
    return false;
  };

  // Greedy upper bound
  const upper = new Set(greedyColoring(n, edges)).size;

  for (let k = 1; k <= upper; k++) {
    colors.fill(-1);
    if (backtrack(0, k)) return k;
  }

  return upper;
}
