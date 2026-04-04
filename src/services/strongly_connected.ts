// Strongly Connected Components: Kosaraju O(V+E) and Tarjan O(V+E)

function buildAdj(n: number, edges: [number, number][]): number[][] {
  const adj: number[][] = Array.from({ length: n }, () => []);
  for (const [u, v] of edges) adj[u].push(v);
  return adj;
}

export function kosarajuSCC(n: number, edges: [number, number][]): number[][] {
  const adj = buildAdj(n, edges);
  const radj: number[][] = Array.from({ length: n }, () => []);
  for (const [u, v] of edges) radj[v].push(u);

  const visited = new Uint8Array(n);
  const order: number[] = [];

  function dfs1(u: number): void {
    visited[u] = 1;
    for (const v of adj[u]) if (!visited[v]) dfs1(v);
    order.push(u);
  }

  for (let i = 0; i < n; i++) if (!visited[i]) dfs1(i);

  visited.fill(0);
  const sccs: number[][] = [];

  function dfs2(u: number, scc: number[]): void {
    visited[u] = 1;
    scc.push(u);
    for (const v of radj[u]) if (!visited[v]) dfs2(v, scc);
  }

  for (let i = n - 1; i >= 0; i--) {
    const u = order[i];
    if (!visited[u]) {
      const scc: number[] = [];
      dfs2(u, scc);
      sccs.push(scc);
    }
  }

  return sccs;
}

export function tarjanSCC(n: number, edges: [number, number][]): number[][] {
  const adj = buildAdj(n, edges);
  const index = new Int32Array(n).fill(-1);
  const lowlink = new Int32Array(n);
  const onStack = new Uint8Array(n);
  const stack: number[] = [];
  const sccs: number[][] = [];
  let idx = 0;

  function strongconnect(v: number): void {
    index[v] = lowlink[v] = idx++;
    stack.push(v);
    onStack[v] = 1;

    for (const w of adj[v]) {
      if (index[w] === -1) {
        strongconnect(w);
        lowlink[v] = Math.min(lowlink[v], lowlink[w]);
      } else if (onStack[w]) {
        lowlink[v] = Math.min(lowlink[v], index[w]);
      }
    }

    if (lowlink[v] === index[v]) {
      const scc: number[] = [];
      let w: number;
      do {
        w = stack.pop()!;
        onStack[w] = 0;
        scc.push(w);
      } while (w !== v);
      sccs.push(scc);
    }
  }

  for (let i = 0; i < n; i++) if (index[i] === -1) strongconnect(i);
  return sccs;
}
