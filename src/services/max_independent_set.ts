/**
 * Maximum Independent Set (MIS) algorithms:
 * 1. isBipartite: 2-coloring check using BFS O(n+m)
 * 2. maxIndependentSetBipartite: König's theorem MIS = n - max_matching for bipartite O(n*m)
 * 3. maxIndependentSetBruteForce: exact algorithm for small graphs O(2^n * n)
 *
 * MIS: a set S of vertices such that no two vertices in S are adjacent.
 * For bipartite graphs: |MIS| = n - |max_matching| (König's theorem)
 */

/** Check if graph is bipartite using 2-coloring via BFS */
export function isBipartite(n: number, edges: number[][]): boolean {
  const adj: number[][] = Array.from({ length: n }, () => []);
  for (const [u, v] of edges) {
    adj[u].push(v);
    adj[v].push(u);
  }
  const color = new Int8Array(n).fill(-1);
  for (let s = 0; s < n; s++) {
    if (color[s] !== -1) continue;
    color[s] = 0;
    const queue = [s];
    while (queue.length > 0) {
      const u = queue.shift()!;
      for (const v of adj[u]) {
        if (color[v] === -1) {
          color[v] = 1 - color[u];
          queue.push(v);
        } else if (color[v] === color[u]) {
          return false;
        }
      }
    }
  }
  return true;
}

/** Augmenting path bipartite matching via DFS (Hopcroft-Karp simplified) */
function bipartiteMaxMatching(
  n: number,
  left: number[],
  adj: number[][]
): number[] {
  const match = new Int32Array(n).fill(-1);
  const visited = new Uint8Array(n);

  function dfs(u: number): boolean {
    for (const v of adj[u]) {
      if (!visited[v]) {
        visited[v] = 1;
        if (match[v] === -1 || dfs(match[v])) {
          match[v] = u;
          return true;
        }
      }
    }
    return false;
  }

  let size = 0;
  for (const u of left) {
    visited.fill(0);
    if (dfs(u)) size++;
  }
  return Array.from(match);
}

/**
 * Maximum Independent Set for bipartite graphs via König's theorem.
 * |MIS| = n - |max_matching|
 * Computes the actual MIS by finding minimum vertex cover then taking complement.
 */
export function maxIndependentSetBipartite(
  n: number,
  edges: number[][]
): Set<number> {
  if (!isBipartite(n, edges)) {
    throw new Error("Graph is not bipartite");
  }

  const adj: number[][] = Array.from({ length: n }, () => []);
  for (const [u, v] of edges) {
    adj[u].push(v);
    adj[v].push(u);
  }

  // 2-color the graph
  const color = new Int8Array(n).fill(-1);
  const leftNodes: number[] = [];
  const rightNodes: number[] = [];
  for (let s = 0; s < n; s++) {
    if (color[s] !== -1) continue;
    color[s] = 0;
    leftNodes.push(s);
    const queue = [s];
    while (queue.length > 0) {
      const u = queue.shift()!;
      for (const v of adj[u]) {
        if (color[v] === -1) {
          color[v] = 1 - color[u];
          if (color[v] === 1) rightNodes.push(v);
          else leftNodes.push(v);
          queue.push(v);
        }
      }
    }
  }

  // Build directed graph for König's: left -> right edges only
  const leftAdj: number[][] = Array.from({ length: n }, () => []);
  for (const [u, v] of edges) {
    if (color[u] === 0 && color[v] === 1) leftAdj[u].push(v);
    else if (color[v] === 0 && color[u] === 1) leftAdj[v].push(u);
  }

  // Find matching
  const match = bipartiteMaxMatching(n, leftNodes, leftAdj);
  const matchLeft = new Set<number>();
  for (let v = 0; v < n; v++) {
    if (match[v] !== -1) matchLeft.add(match[v]);
  }

  // König's: minimum vertex cover via alternating path from unmatched left nodes
  const inCover = new Set<number>();
  const visited = new Set<number>();

  function altDFS(u: number): void {
    if (visited.has(u)) return;
    visited.add(u);
    // Follow unmatched edges to right
    for (const v of leftAdj[u]) {
      if (!visited.has(v)) {
        visited.add(v);
        inCover.add(v); // right node in cover
        // Follow matched edge back to left
        if (match[v] !== -1 && !visited.has(match[v])) {
          visited.add(match[v]);
          inCover.delete(match[v]); // matched left not in cover
          altDFS(match[v]);
        }
      }
    }
  }

  // Start alternating paths from unmatched left nodes
  for (const u of leftNodes) {
    if (!matchLeft.has(u)) {
      altDFS(u);
    }
  }

  // MIS = complement of min vertex cover
  // Left nodes NOT visited by altDFS are in cover
  // Right nodes visited by altDFS are in cover
  const minCover = new Set<number>();
  for (const u of leftNodes) {
    if (!visited.has(u)) minCover.add(u);
  }
  for (const v of rightNodes) {
    if (visited.has(v)) minCover.add(v);
  }

  // MIS = all nodes NOT in min cover
  const mis = new Set<number>();
  for (let i = 0; i < n; i++) {
    if (!minCover.has(i)) mis.add(i);
  }
  return mis;
}

/**
 * Brute force maximum independent set for small graphs (n <= 20).
 * Tries all 2^n subsets and returns the largest independent one.
 */
export function maxIndependentSetBruteForce(
  n: number,
  edges: number[][]
): Set<number> {
  let bestSize = 0;
  let bestMask = 0;

  for (let mask = 0; mask < (1 << n); mask++) {
    let size = 0;
    let valid = true;
    for (const [u, v] of edges) {
      if ((mask >> u & 1) && (mask >> v & 1)) { valid = false; break; }
    }
    if (!valid) continue;
    for (let i = 0; i < n; i++) if (mask >> i & 1) size++;
    if (size > bestSize) { bestSize = size; bestMask = mask; }
  }

  const mis = new Set<number>();
  for (let i = 0; i < n; i++) {
    if (bestMask >> i & 1) mis.add(i);
  }
  return mis;
}
