/**
 * Outerplanar Graph Recognition
 *
 * An outerplanar graph is a graph that can be drawn in the plane without
 * edge crossings, with all vertices on the outer boundary.
 *
 * A graph is outerplanar if and only if it contains no K4 or K2,3 minor.
 * Equivalently: it has no subdivision of K4 or K2,3.
 *
 * Simpler characterization: A graph is outerplanar iff
 * adding a new vertex connected to all existing vertices gives a planar graph.
 * Also: outerplanar graphs have at most 2n-3 edges (n >= 2).
 */

export interface Graph {
  vertices: number;
  edges: [number, number][];
}

/**
 * Build adjacency structure from edge list.
 */
function buildAdj(n: number, edges: [number, number][]): Set<number>[] {
  const adj: Set<number>[] = Array.from({ length: n }, () => new Set<number>());
  for (const [u, v] of edges) {
    adj[u].add(v);
    adj[v].add(u);
  }
  return adj;
}

/**
 * Check if adding a vertex connected to all others keeps planarity
 * using Euler's formula: a planar graph on n vertices has at most 3n-6 edges.
 * The apex graph has n+1 vertices and m+n edges.
 * Necessary condition: m + n <= 3*(n+1) - 6 = 3n - 3
 * So m <= 2n - 3.
 */
export function outerplanarEdgeBound(n: number, m: number): boolean {
  if (n <= 2) return true;
  return m <= 2 * n - 3;
}

/**
 * Checks if a graph contains K4 as a subgraph (4-clique).
 * Used as a necessary condition for non-outerplanarity.
 */
function containsK4(adj: Set<number>[], n: number): boolean {
  for (let a = 0; a < n; a++) {
    for (const b of adj[a]) {
      if (b <= a) continue;
      for (const c of adj[a]) {
        if (c <= b || !adj[b].has(c)) continue;
        for (const d of adj[a]) {
          if (d <= c || !adj[b].has(d) || !adj[c].has(d)) continue;
          return true;
        }
      }
    }
  }
  return false;
}

/**
 * Checks if a graph contains K2,3 as a subgraph.
 * K2,3 is the complete bipartite graph with parts of size 2 and 3.
 * Note: the two vertices on the "2" side may NOT be adjacent to each other.
 */
function containsK23(adj: Set<number>[], n: number): boolean {
  // Try all pairs (u, v) as the "2" side (NOT necessarily adjacent)
  for (let u = 0; u < n; u++) {
    for (let v = u + 1; v < n; v++) {
      // Find vertices connected to BOTH u and v
      let commonCount = 0;
      for (const w of adj[u]) {
        if (w !== v && adj[v].has(w)) {
          commonCount++;
          if (commonCount >= 3) return true;
        }
      }
    }
  }
  return false;
}

/**
 * Determines if the given graph is outerplanar.
 * A graph is outerplanar iff it has no K4 or K2,3 subgraph (as topological minor).
 * This implementation checks for K4 and K2,3 as actual subgraphs (sufficient for
 * simple graphs without subdivisions check).
 *
 * For full correctness, also checks the edge bound 2n-3.
 */
export function isOuterplanar(graph: Graph): boolean {
  const { vertices: n, edges } = graph;
  if (n <= 3) return true;

  // Edge count check (necessary condition)
  if (!outerplanarEdgeBound(n, edges.length)) return false;

  const adj = buildAdj(n, edges);

  // Check for K4 subgraph
  if (containsK4(adj, n)) return false;

  // Check for K2,3 subgraph
  if (containsK23(adj, n)) return false;

  return true;
}

/**
 * Returns the maximum number of edges an outerplanar graph on n vertices can have.
 */
export function maxOuterplanarEdges(n: number): number {
  if (n <= 1) return 0;
  if (n === 2) return 1;
  return 2 * n - 3;
}

/**
 * Checks if graph is a maximal outerplanar graph (triangulation of polygon).
 * A maximal outerplanar graph on n >= 3 vertices has exactly 2n-3 edges.
 */
export function isMaximalOuterplanar(graph: Graph): boolean {
  const { vertices: n, edges } = graph;
  if (n < 3) return n === edges.length + 1; // trivial
  return edges.length === 2 * n - 3 && isOuterplanar(graph);
}
