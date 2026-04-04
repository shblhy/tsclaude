/**
 * Edmonds-Karp algorithm (BFS-based Ford-Fulkerson) for maximum flow.
 * @param capacity n×n capacity matrix (capacity[u][v] = capacity of edge u->v)
 * @param source source node index
 * @param sink sink node index
 * @returns maximum flow value
 */
export function maxFlow(capacity: number[][], source: number, sink: number): number {
  if (source === sink) return 0;
  const n = capacity.length;
  // Work on a copy to avoid mutating input
  const cap = capacity.map(row => [...row]);
  let totalFlow = 0;

  function bfs(): number[] | null {
    const parent = new Array(n).fill(-1);
    parent[source] = source;
    const queue: number[] = [source];

    while (queue.length > 0) {
      const u = queue.shift()!;
      for (let v = 0; v < n; v++) {
        if (parent[v] === -1 && cap[u][v] > 0) {
          parent[v] = u;
          if (v === sink) return parent;
          queue.push(v);
        }
      }
    }
    return null;
  }

  let parent: number[] | null;
  while ((parent = bfs()) !== null) {
    // Find min capacity along the path
    let pathFlow = Infinity;
    let v = sink;
    while (v !== source) {
      const u = parent[v];
      pathFlow = Math.min(pathFlow, cap[u][v]);
      v = u;
    }

    // Update capacities along the path
    v = sink;
    while (v !== source) {
      const u = parent[v];
      cap[u][v] -= pathFlow;
      cap[v][u] += pathFlow;
      v = u;
    }

    totalFlow += pathFlow;
  }

  return totalFlow;
}
