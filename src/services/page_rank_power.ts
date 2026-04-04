/**
 * PageRank via power iteration with dangling-node correction.
 * d = damping factor (default 0.85), converges when L1 diff < tol.
 */
export function pageRankPower(
  n: number,
  edges: number[][],
  d: number = 0.85,
  maxIter: number = 200,
  tol: number = 1e-8
): number[] {
  // Build out-degree and adjacency
  const outDeg = new Array(n).fill(0);
  const inEdges: number[][] = Array.from({ length: n }, () => []);
  for (const [u, v] of edges) {
    if (u !== v) {
      outDeg[u]++;
      inEdges[v].push(u);
    }
  }

  let rank = new Array(n).fill(1 / n);

  for (let iter = 0; iter < maxIter; iter++) {
    // Dangling nodes contribute their rank uniformly
    let dangling = 0;
    for (let i = 0; i < n; i++) if (outDeg[i] === 0) dangling += rank[i];

    const newRank = new Array(n).fill((1 - d + d * dangling) / n);
    for (let v = 0; v < n; v++) {
      for (const u of inEdges[v]) {
        newRank[v] += d * rank[u] / outDeg[u];
      }
    }

    // L1 convergence check
    let diff = 0;
    for (let i = 0; i < n; i++) diff += Math.abs(newRank[i] - rank[i]);
    rank = newRank;
    if (diff < tol) break;
  }

  return rank;
}
