export function findBridges(n: number, edges: [number, number][]): [number, number][] {
  const adj: [number, number][][] = Array.from({ length: n }, () => []);
  
  edges.forEach(([u, v], idx) => {
    adj[u].push([v, idx]);
    adj[v].push([u, idx]);
  });

  const disc = new Array(n).fill(-1);
  const low = new Array(n).fill(0);
  const bridges: [number, number][] = [];
  let timer = 0;

  const dfs = (u: number, parentEdge: number) => {
    disc[u] = low[u] = timer++;
    for (const [v, eid] of adj[u]) {
      if (eid === parentEdge) continue;
      if (disc[v] !== -1) {
        low[u] = Math.min(low[u], disc[v]);
      } else {
        dfs(v, eid);
        low[u] = Math.min(low[u], low[v]);
        if (low[v] > disc[u]) {
          bridges.push(edges[eid]);
        }
      }
    }
  };

  for (let i = 0; i < n; i++) {
    if (disc[i] === -1) dfs(i, -1);
  }

  return bridges;
}
