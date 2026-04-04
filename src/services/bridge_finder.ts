// Bridge finder: Tarjan's O(V+E) algorithm for finding bridge edges

export function findBridges(n: number, edges: [number, number][]): [number, number][] {
  const adj: [number, number][][] = Array.from({ length: n }, () => []);
  for (let i = 0; i < edges.length; i++) {
    const [u, v] = edges[i];
    adj[u].push([v, i]);
    adj[v].push([u, i]);
  }

  const disc = new Int32Array(n).fill(-1);
  const low = new Int32Array(n);
  const bridges: [number, number][] = [];
  let timer = 0;

  function dfs(u: number, parentEdge: number): void {
    disc[u] = low[u] = timer++;
    for (const [v, eid] of adj[u]) {
      if (eid === parentEdge) continue;
      if (disc[v] === -1) {
        dfs(v, eid);
        low[u] = Math.min(low[u], low[v]);
        if (low[v] > disc[u]) bridges.push(edges[eid]);
      } else {
        low[u] = Math.min(low[u], disc[v]);
      }
    }
  }

  for (let i = 0; i < n; i++) if (disc[i] === -1) dfs(i, -1);
  return bridges;
}
