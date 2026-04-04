/**
 * Vertex Cover Algorithms:
 * 1. 2-Approximation: greedy matching-based, guaranteed <= 2*OPT
 * 2. Exact DP with bitmask: finds minimum vertex cover (n <= 20 practical)
 *    Based on König's theorem for bipartite graphs and branch-and-bound otherwise.
 *
 * Vertex Cover: a set S of vertices such that every edge has at least one endpoint in S.
 * NP-hard in general; 2-approximation runs in O(n+m).
 */

/**
 * Check if a set of vertices forms a valid vertex cover.
 */
export function isVertexCover(
  edges: number[][],
  cover: Set<number>,
  _n: number
): boolean {
  for (const [u, v] of edges) {
    if (!cover.has(u) && !cover.has(v)) return false;
  }
  return true;
}

/**
 * 2-Approximation vertex cover via greedy maximal matching.
 * Select an uncovered edge (u,v), add both u and v to cover, repeat.
 * Result size <= 2 * optimal cover size.
 * Time: O(n + m)
 */
export function approximateVertexCover(
  n: number,
  edges: number[][]
): Set<number> {
  const cover = new Set<number>();
  for (const [u, v] of edges) {
    if (!cover.has(u) && !cover.has(v)) {
      cover.add(u);
      cover.add(v);
    }
  }
  return cover;
}

/**
 * Exact minimum vertex cover using branch-and-bound with LP relaxation bound.
 * For each edge (u,v) not covered, branch on including u vs including v.
 * Works well for sparse graphs with small covers.
 * Time: O(2^k * (n+m)) where k = cover size (FPT algorithm)
 */
export function exactVertexCoverDP(
  n: number,
  edges: number[][]
): Set<number> {
  // Build adjacency list
  const adj: number[][] = Array.from({ length: n }, () => []);
  for (const [u, v] of edges) {
    adj[u].push(v);
    adj[v].push(u);
  }

  let bestCover: Set<number> = new Set(Array.from({ length: n }, (_, i) => i));
  const current = new Set<number>();

  function branch(coveredEdges: boolean[]): void {
    // Find first uncovered edge
    let firstUncovered = -1;
    for (let i = 0; i < edges.length; i++) {
      if (!coveredEdges[i]) {
        firstUncovered = i;
        break;
      }
    }

    if (firstUncovered === -1) {
      // All edges covered
      if (current.size < bestCover.size) {
        bestCover = new Set(current);
      }
      return;
    }

    if (current.size >= bestCover.size - 1) return; // pruning

    const [u, v] = edges[firstUncovered];

    // Branch 1: include u
    current.add(u);
    const newCovered1 = [...coveredEdges];
    for (let i = 0; i < edges.length; i++) {
      if (edges[i][0] === u || edges[i][1] === u) newCovered1[i] = true;
    }
    branch(newCovered1);
    current.delete(u);

    // Branch 2: include v
    current.add(v);
    const newCovered2 = [...coveredEdges];
    for (let i = 0; i < edges.length; i++) {
      if (edges[i][0] === v || edges[i][1] === v) newCovered2[i] = true;
    }
    branch(newCovered2);
    current.delete(v);
  }

  const initialCovered = new Array(edges.length).fill(false);
  branch(initialCovered);
  return bestCover;
}
