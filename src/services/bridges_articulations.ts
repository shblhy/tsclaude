/**
 * Finds bridges and articulation points in an undirected graph using DFS.
 * Time complexity: O(V + E)
 */
export interface BridgesArticulationsResult {
  bridges: [number, number][];
  articulationPoints: number[];
}

export function findBridgesAndArticulations(
  n: number,
  edges: [number, number][]
): BridgesArticulationsResult {
  const adj: number[][] = Array.from({ length: n }, () => []);
  for (const [u, v] of edges) {
    adj[u].push(v);
    adj[v].push(u);
  }

  const disc = new Array<number>(n).fill(-1);
  const low = new Array<number>(n).fill(0);
  const parent = new Array<number>(n).fill(-1);
  const isAP = new Array<boolean>(n).fill(false);
  const bridges: [number, number][] = [];
  let timer = 0;

  const dfs = (u: number): void => {
    disc[u] = low[u] = timer++;
    let childCount = 0;

    for (const v of adj[u]) {
      if (disc[v] === -1) {
        childCount++;
        parent[v] = u;
        dfs(v);
        low[u] = Math.min(low[u], low[v]);

        // u is articulation point if:
        // 1) root with 2+ children, or 2) non-root with low[v] >= disc[u]
        if (parent[u] === -1 && childCount > 1) isAP[u] = true;
        if (parent[u] !== -1 && low[v] >= disc[u]) isAP[u] = true;

        // (u, v) is a bridge if low[v] > disc[u]
        if (low[v] > disc[u]) {
          bridges.push([Math.min(u, v), Math.max(u, v)]);
        }
      } else if (v !== parent[u]) {
        low[u] = Math.min(low[u], disc[v]);
      }
    }
  };

  for (let i = 0; i < n; i++) {
    if (disc[i] === -1) dfs(i);
  }

  const articulationPoints = isAP
    .map((ap, i) => (ap ? i : -1))
    .filter((i) => i >= 0) as number[];

  return { bridges, articulationPoints };
}
