/**
 * Hamiltonian Path and Cycle detection via backtracking.
 * Time complexity: O(n!) worst case.
 * Returns the path/cycle as an array of node indices, or null if not found.
 */

function buildAdj(n: number, edges: [number, number][]): boolean[][] {
  const adj: boolean[][] = Array.from({ length: n }, () =>
    new Array<boolean>(n).fill(false)
  );
  for (const [u, v] of edges) {
    adj[u][v] = true;
    adj[v][u] = true;
  }
  return adj;
}

/** Finds a Hamiltonian path visiting all n nodes. */
export function hamiltonianPath(
  n: number,
  edges: [number, number][]
): number[] | null {
  const adj = buildAdj(n, edges);
  const path: number[] = [];
  const visited = new Array<boolean>(n).fill(false);

  const backtrack = (): boolean => {
    if (path.length === n) return true;
    const last = path.length === 0 ? -1 : path[path.length - 1];
    for (let v = 0; v < n; v++) {
      if (visited[v]) continue;
      if (last === -1 || adj[last][v]) {
        visited[v] = true;
        path.push(v);
        if (backtrack()) return true;
        path.pop();
        visited[v] = false;
      }
    }
    return false;
  };

  // Try starting from each node
  for (let start = 0; start < n; start++) {
    path.length = 0;
    visited.fill(false);
    visited[start] = true;
    path.push(start);
    if (backtrack()) return path;
  }
  return null;
}

/** Finds a Hamiltonian cycle visiting all n nodes and returning to start. */
export function hamiltonianCycle(
  n: number,
  edges: [number, number][]
): number[] | null {
  if (n < 3) return null;
  const adj = buildAdj(n, edges);
  const path: number[] = [0];
  const visited = new Array<boolean>(n).fill(false);
  visited[0] = true;

  const backtrack = (): boolean => {
    if (path.length === n) {
      return adj[path[path.length - 1]][0];
    }
    const last = path[path.length - 1];
    for (let v = 0; v < n; v++) {
      if (visited[v] || !adj[last][v]) continue;
      visited[v] = true;
      path.push(v);
      if (backtrack()) return true;
      path.pop();
      visited[v] = false;
    }
    return false;
  };

  return backtrack() ? [...path] : null;
}
