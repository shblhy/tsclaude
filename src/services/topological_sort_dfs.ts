// Topological sort via DFS (post-order reversal); O(V+E)

export function topologicalSort(n: number, edges: [number, number][]): number[] | null {
  const adj: number[][] = Array.from({ length: n }, () => []);
  for (const [u, v] of edges) adj[u].push(v);

  const WHITE = 0, GRAY = 1, BLACK = 2;
  const color = new Uint8Array(n);
  const result: number[] = [];
  let cycleDetected = false;

  function dfs(u: number): void {
    if (cycleDetected) return;
    color[u] = GRAY;
    for (const v of adj[u]) {
      if (color[v] === GRAY) { cycleDetected = true; return; }
      if (color[v] === WHITE) dfs(v);
    }
    color[u] = BLACK;
    result.push(u);
  }

  for (let i = 0; i < n; i++) {
    if (color[i] === WHITE) dfs(i);
  }

  if (cycleDetected) return null;
  return result.reverse();
}

export function hasCycle(n: number, edges: [number, number][]): boolean {
  return topologicalSort(n, edges) === null;
}
