/**
 * Kosaraju's algorithm for finding strongly connected components (SCCs).
 * Time complexity: O(V + E) with two DFS passes.
 * Returns array of SCCs, each SCC is a sorted array of node indices.
 * SCCs are returned in reverse topological order.
 */
export function kosarajuSCC(
  n: number,
  edges: [number, number][]
): number[][] {
  const adj: number[][] = Array.from({ length: n }, () => []);
  const radj: number[][] = Array.from({ length: n }, () => []);
  for (const [u, v] of edges) {
    adj[u].push(v);
    radj[v].push(u);
  }

  // First pass: DFS on original graph, record finish order
  const visited = new Array<boolean>(n).fill(false);
  const order: number[] = [];

  const dfs1 = (v: number): void => {
    visited[v] = true;
    for (const u of adj[v]) {
      if (!visited[u]) dfs1(u);
    }
    order.push(v);
  };

  for (let i = 0; i < n; i++) {
    if (!visited[i]) dfs1(i);
  }

  // Second pass: DFS on reversed graph in reverse finish order
  const comp = new Array<number>(n).fill(-1);
  const sccs: number[][] = [];

  const dfs2 = (v: number, c: number): void => {
    comp[v] = c;
    for (const u of radj[v]) {
      if (comp[u] === -1) dfs2(u, c);
    }
  };

  for (let i = order.length - 1; i >= 0; i--) {
    const v = order[i];
    if (comp[v] === -1) {
      dfs2(v, sccs.length);
      sccs.push([]);
    }
  }

  // Group nodes by component
  for (let v = 0; v < n; v++) {
    sccs[comp[v]].push(v);
  }

  return sccs.map((scc) => scc.sort((a, b) => a - b));
}
