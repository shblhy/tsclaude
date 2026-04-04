/**
 * Detect cycle in a directed graph using DFS.
 * @param adj adjacency list: node -> list of neighbors
 * @param numNodes total number of nodes (0..numNodes-1)
 */
export function detectCycle(adj: Map<number, number[]>, numNodes: number): boolean {
  const WHITE = 0; // unvisited
  const GRAY = 1;  // in current path
  const BLACK = 2; // fully processed
  const color = new Array(numNodes).fill(WHITE);

  function dfs(u: number): boolean {
    color[u] = GRAY;
    for (const v of (adj.get(u) ?? [])) {
      if (color[v] === GRAY) return true;
      if (color[v] === WHITE && dfs(v)) return true;
    }
    color[u] = BLACK;
    return false;
  }

  for (let i = 0; i < numNodes; i++) {
    if (color[i] === WHITE) {
      if (dfs(i)) return true;
    }
  }
  return false;
}

/**
 * Detect cycle in a linked list represented as next-index array.
 * next[i] = index of next node, -1 = null.
 * Uses Floyd's tortoise and hare algorithm.
 */
export function hasCycleFloyd(next: number[]): boolean {
  if (next.length === 0) return false;
  let slow = 0;
  let fast = 0;

  do {
    slow = next[slow];
    const f1 = next[fast];
    if (f1 === -1 || f1 >= next.length) return false;
    fast = next[f1];
    if (slow === -1 || slow >= next.length) return false;
    if (fast === -1 || fast >= next.length) return false;
    if (slow === fast) return true;
  } while (slow !== fast);

  return true;
}
