// Hall's Marriage Theorem: check Hall's condition and find perfect bipartite matching

/** Check Hall's condition: for every subset S of left nodes, |N(S)| >= |S| */
export function hallConditionHolds(neighbors: number[][], rightSize: number): boolean {
  const n = neighbors.length;
  // Check all 2^n subsets
  for (let mask = 1; mask < (1 << n); mask++) {
    const subset: number[] = [];
    for (let i = 0; i < n; i++) if (mask >> i & 1) subset.push(i);
    const reachable = new Set<number>();
    for (const u of subset) for (const v of neighbors[u]) reachable.add(v);
    if (reachable.size < subset.length) return false;
  }
  return true;
}

/** Augmenting path matching; returns assignment array or null if no perfect match */
export function findPerfectMatching(neighbors: number[][], rightSize: number): number[] | null {
  const n = neighbors.length;
  const matchL = new Int32Array(n).fill(-1);
  const matchR = new Int32Array(rightSize).fill(-1);

  function augment(u: number, visited: Uint8Array): boolean {
    for (const v of neighbors[u]) {
      if (visited[v]) continue;
      visited[v] = 1;
      if (matchR[v] === -1 || augment(matchR[v], visited)) {
        matchL[u] = v;
        matchR[v] = u;
        return true;
      }
    }
    return false;
  }

  for (let u = 0; u < n; u++) {
    const visited = new Uint8Array(rightSize);
    augment(u, visited);
  }

  if (matchL.some(v => v === -1)) return null;
  return Array.from(matchL);
}
