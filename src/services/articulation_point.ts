// Articulation points (cut vertices): Tarjan's O(V+E) algorithm

export function findArticulationPoints(n: number, edges: [number, number][]): number[] {
  const adj: number[][] = Array.from({ length: n }, () => []);
  for (const [u, v] of edges) { adj[u].push(v); adj[v].push(u); }

  const disc = new Int32Array(n).fill(-1);
  const low = new Int32Array(n);
  const isAP = new Uint8Array(n);
  let timer = 0;

  function dfs(u: number, parent: number): void {
    disc[u] = low[u] = timer++;
    let childCount = 0;

    for (const v of adj[u]) {
      if (disc[v] === -1) {
        childCount++;
        dfs(v, u);
        low[u] = Math.min(low[u], low[v]);
        // Root with 2+ children, or non-root with bridge subtree
        if (parent === -1 && childCount > 1) isAP[u] = 1;
        if (parent !== -1 && low[v] >= disc[u]) isAP[u] = 1;
      } else if (v !== parent) {
        low[u] = Math.min(low[u], disc[v]);
      }
    }
  }

  for (let i = 0; i < n; i++) if (disc[i] === -1) dfs(i, -1);

  const result: number[] = [];
  for (let i = 0; i < n; i++) if (isAP[i]) result.push(i);
  return result;
}
