/**
 * Euler path / circuit algorithms for undirected graphs.
 * Uses Hierholzer's algorithm.
 */

export function hasEulerianCircuit(adj: Map<number, number[]>, numNodes: number): boolean {
  for (let i = 0; i < numNodes; i++) {
    const degree = (adj.get(i) ?? []).length;
    if (degree % 2 !== 0) return false;
  }
  return true;
}

/**
 * Find Eulerian path or circuit using Hierholzer's algorithm.
 * Returns null if no Eulerian path exists (more than 2 odd-degree nodes).
 */
export function findEulerianPath(
  adj: Map<number, number[]>,
  numNodes: number
): number[] | null {
  if (numNodes === 0) return null;

  // Copy adjacency list to allow edge removal
  const graph = new Map<number, number[]>();
  for (let i = 0; i < numNodes; i++) {
    graph.set(i, [...(adj.get(i) ?? [])]);
  }

  // Find odd-degree nodes
  const oddNodes: number[] = [];
  for (let i = 0; i < numNodes; i++) {
    if ((graph.get(i)?.length ?? 0) % 2 !== 0) oddNodes.push(i);
  }

  // Eulerian path requires 0 or 2 odd-degree vertices
  if (oddNodes.length !== 0 && oddNodes.length !== 2) return null;

  // Start from odd-degree node if path, else node with edges
  let start = 0;
  if (oddNodes.length === 2) {
    start = oddNodes[0];
  } else {
    for (let i = 0; i < numNodes; i++) {
      if ((graph.get(i)?.length ?? 0) > 0) {
        start = i;
        break;
      }
    }
  }

  const path: number[] = [];
  const stack: number[] = [start];

  while (stack.length > 0) {
    const v = stack[stack.length - 1];
    const neighbors = graph.get(v) ?? [];
    if (neighbors.length === 0) {
      path.push(stack.pop()!);
    } else {
      const u = neighbors.pop()!;
      // Remove reverse edge
      const uNeighbors = graph.get(u) ?? [];
      const idx = uNeighbors.lastIndexOf(v);
      if (idx !== -1) uNeighbors.splice(idx, 1);
      stack.push(u);
    }
  }

  // Verify all edges used
  const totalEdges = [...adj.values()].reduce((s, a) => s + a.length, 0) / 2;
  if (path.length !== totalEdges + 1) return null;

  return path.reverse();
}
