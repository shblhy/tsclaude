// Minimum Vertex Cover for bipartite graphs via König's theorem (MVC = n - max matching)

export function isVertexCover(n: number, edges: [number, number][], cover: number[]): boolean {
  const inCover = new Set(cover);
  return edges.every(([u, v]) => inCover.has(u) || inCover.has(v));
}

/** König's theorem: MVC of bipartite graph = complement of max independent set */
export function minVertexCoverBipartite(
  n: number,
  edges: [number, number][],
  leftNodes: number[],
  rightNodes: number[]
): number[] {
  // Find max matching via augmenting paths
  const leftSet = new Set(leftNodes);
  const rightSet = new Set(rightNodes);
  const adj = new Map<number, number[]>();
  for (const [u, v] of edges) {
    if (!adj.has(u)) adj.set(u, []);
    if (!adj.has(v)) adj.set(v, []);
    adj.get(u)!.push(v);
    adj.get(v)!.push(u);
  }

  const matchL = new Map<number, number>();
  const matchR = new Map<number, number>();

  function augment(u: number, visited: Set<number>): boolean {
    for (const v of (adj.get(u) ?? [])) {
      if (visited.has(v)) continue;
      visited.add(v);
      if (!matchR.has(v) || augment(matchR.get(v)!, visited)) {
        matchL.set(u, v); matchR.set(v, u); return true;
      }
    }
    return false;
  }

  for (const u of leftNodes) {
    augment(u, new Set());
  }

  // König: find min vertex cover from max matching
  // T = unmatched left nodes, alternate reachability
  const unmatchedL = new Set(leftNodes.filter(u => !matchL.has(u)));
  const reachL = new Set<number>(unmatchedL);
  const reachR = new Set<number>();

  let changed = true;
  while (changed) {
    changed = false;
    for (const u of reachL) {
      for (const v of (adj.get(u) ?? [])) {
        if (!reachR.has(v)) { reachR.add(v); changed = true; }
      }
    }
    for (const v of reachR) {
      const u = matchR.get(v);
      if (u !== undefined && !reachL.has(u)) { reachL.add(u); changed = true; }
    }
  }

  // Cover = left nodes NOT in reachL + right nodes in reachR
  const cover: number[] = [];
  for (const u of leftNodes) if (!reachL.has(u)) cover.push(u);
  for (const v of rightNodes) if (reachR.has(v)) cover.push(v);
  return cover;
}
