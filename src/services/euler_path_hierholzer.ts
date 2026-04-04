// Hierholzer's algorithm for Eulerian path/circuit; O(V+E)

export function hasEulerianPath(n: number, edges: [number, number][]): boolean {
  if (edges.length === 0) return n <= 1;
  const deg = new Int32Array(n);
  const adj: Set<number>[] = Array.from({ length: n }, () => new Set());
  for (const [u, v] of edges) {
    deg[u]++; deg[v]++;
    adj[u].add(v); adj[v].add(u);
  }
  // Check connectivity (only nodes with edges)
  const active = new Set(edges.flat());
  const visited = new Set<number>();
  function dfs(u: number): void {
    visited.add(u);
    for (const v of adj[u]) if (!visited.has(v) && active.has(v)) dfs(v);
  }
  const start = [...active][0];
  dfs(start);
  if (visited.size < active.size) return false;
  // 0 or 2 odd-degree vertices
  const odd = Array.from(active).filter(v => deg[v] % 2 !== 0).length;
  return odd === 0 || odd === 2;
}

export function hierholzer(n: number, edges: [number, number][], directed: boolean): number[] | null {
  if (!hasEulerianPath(n, edges)) return null;
  const deg = new Int32Array(n);
  const adj: [number, number][][] = Array.from({ length: n }, () => []);
  const used = new Uint8Array(edges.length);

  for (let i = 0; i < edges.length; i++) {
    const [u, v] = edges[i];
    adj[u].push([v, i]);
    deg[u]++;
    if (!directed) { adj[v].push([u, i]); deg[v]++; }
    else deg[v]--;
  }

  // Find start vertex: odd degree or any active vertex
  let start = edges[0][0];
  for (let i = 0; i < n; i++) {
    if (directed ? deg[i] > 0 : deg[i] % 2 !== 0) { start = i; break; }
  }

  const stack = [start];
  const path: number[] = [];
  const curIdx = new Int32Array(n);

  while (stack.length > 0) {
    const v = stack[stack.length - 1];
    let found = false;
    while (curIdx[v] < adj[v].length) {
      const [u, eid] = adj[v][curIdx[v]];
      curIdx[v]++;
      if (!used[eid]) {
        used[eid] = 1;
        stack.push(u);
        found = true;
        break;
      }
    }
    if (!found) path.push(stack.pop()!);
  }

  if (path.length !== edges.length + 1) return null;
  return path.reverse();
}
