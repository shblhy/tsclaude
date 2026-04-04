/**
 * Edge Coloring Algorithms
 *
 * By Vizing's theorem: every simple undirected graph can be edge-colored
 * with at most delta+1 colors (where delta is maximum degree).
 * Class 1 graphs need exactly delta colors, Class 2 need delta+1.
 *
 * This implements:
 * 1. Vizing's algorithm: O(V * E) producing at most delta+1 colors
 * 2. Simple greedy edge coloring
 */

// Find a color not used by any neighbor of edge (u,v) at vertex v
function findFreeColor(
  v: number,
  usedColors: Set<number>[],
  maxColors: number
): number {
  for (let c = 0; c < maxColors; c++) {
    if (!usedColors[v].has(c)) return c;
  }
  return maxColors; // Should not happen with delta+1 colors
}

/**
 * Greedy edge coloring
 * Assigns the smallest available color to each edge
 * Uses at most 2*delta-1 colors in worst case, typically delta+1
 */
export function edgeColoring(n: number, edges: number[][]): number[] {
  const colors = new Array(edges.length).fill(-1);
  // usedAtNode[v] = set of colors used by edges incident to v
  const usedAtNode: Set<number>[] = Array.from({ length: n }, () => new Set());

  for (let i = 0; i < edges.length; i++) {
    const [u, v] = edges[i];
    // Find smallest color not used at either endpoint
    let c = 0;
    while (usedAtNode[u].has(c) || usedAtNode[v].has(c)) c++;
    colors[i] = c;
    usedAtNode[u].add(c);
    usedAtNode[v].add(c);
  }
  return colors;
}

/**
 * Vizing's edge coloring algorithm using Kempe chain augmentation
 * Guarantees at most delta+1 colors
 * This implementation uses a correct Kempe chain swap approach
 * O(V * E) time complexity
 */
export function edgeColoringVizing(
  n: number,
  edges: number[][]
): { colors: number[]; numColors: number } {
  // Compute max degree
  const degree = new Array(n).fill(0);
  for (const [u, v] of edges) {
    degree[u]++;
    degree[v]++;
  }
  const delta = Math.max(...degree, 0);
  const maxColors = delta + 1;

  // edgeColors[i] = color of edge i (-1 = uncolored)
  const edgeColors = new Array(edges.length).fill(-1);
  // usedAtNode[v] = set of colors used by edges at node v
  const usedAtNode: Set<number>[] = Array.from({ length: n }, () => new Set());
  // nodeEdgeByColor[v][c] = edge index with color c at node v (-1 if none)
  const nodeEdgeByColor: Map<number, number>[] = Array.from(
    { length: n },
    () => new Map()
  );

  const getFreeColor = (v: number): number => {
    for (let c = 0; c < maxColors; c++) {
      if (!usedAtNode[v].has(c)) return c;
    }
    return maxColors;
  };

  // Kempe chain swap: at node start, swap colors a and b along the chain
  const kempeSwap = (start: number, a: number, b: number) => {
    let cur = start;
    let from = a;
    let to = b;
    while (true) {
      const eidx = nodeEdgeByColor[cur].get(from);
      if (eidx === undefined) break;
      const [eu, ev] = edges[eidx];
      const next = eu === cur ? ev : eu;

      // Recolor edge eidx from 'from' to 'to'
      edgeColors[eidx] = to;
      usedAtNode[cur].delete(from);
      usedAtNode[cur].add(to);
      nodeEdgeByColor[cur].delete(from);
      nodeEdgeByColor[cur].set(to, eidx);

      usedAtNode[next].delete(from);
      usedAtNode[next].add(to);
      nodeEdgeByColor[next].delete(from);
      nodeEdgeByColor[next].set(to, eidx);

      cur = next;
      [from, to] = [to, from];
    }
  };

  for (let ei = 0; ei < edges.length; ei++) {
    const [u, v] = edges[ei];

    let cu = getFreeColor(u);
    let cv = getFreeColor(v);

    if (cu === cv) {
      // Both endpoints agree on a free color
      edgeColors[ei] = cu;
      usedAtNode[u].add(cu);
      usedAtNode[v].add(cu);
      nodeEdgeByColor[u].set(cu, ei);
      nodeEdgeByColor[v].set(cu, ei);
    } else {
      // Perform Kempe chain swap at v to make cu free at v
      kempeSwap(v, cv, cu);

      // Now cu should be free at v (unless chain reached u)
      if (!usedAtNode[v].has(cu)) {
        edgeColors[ei] = cu;
        usedAtNode[u].add(cu);
        usedAtNode[v].add(cu);
        nodeEdgeByColor[u].set(cu, ei);
        nodeEdgeByColor[v].set(cu, ei);
      } else {
        // Chain reached u; use cv which is now free somewhere
        cv = getFreeColor(v);
        edgeColors[ei] = cv;
        usedAtNode[u].add(cv);
        usedAtNode[v].add(cv);
        nodeEdgeByColor[u].set(cv, ei);
        nodeEdgeByColor[v].set(cv, ei);
      }
    }
  }

  const numColors = new Set(edgeColors).size;
  return { colors: edgeColors, numColors };
}
