// Johnson's Algorithm: all-pairs shortest paths with reweighting
// Handles negative edges (but not negative cycles)
// Time: O(V*E*log V) using Dijkstra after Bellman-Ford reweighting

type Edge = [number, number, number]; // [from, to, weight]

function bellmanFord(
  n: number,
  edges: Edge[],
  source: number
): number[] | null {
  const dist = new Array(n).fill(Infinity);
  dist[source] = 0;
  for (let i = 0; i < n - 1; i++) {
    for (const [u, v, w] of edges) {
      if (dist[u] !== Infinity && dist[u] + w < dist[v]) {
        dist[v] = dist[u] + w;
      }
    }
  }
  // Check negative cycle
  for (const [u, v, w] of edges) {
    if (dist[u] !== Infinity && dist[u] + w < dist[v]) return null;
  }
  return dist;
}

function dijkstra(
  n: number,
  adj: Map<number, [number, number][]>,
  source: number
): number[] {
  const dist = new Array(n).fill(Infinity);
  dist[source] = 0;
  // Min-heap using simple priority queue
  const heap: [number, number][] = [[0, source]];
  while (heap.length > 0) {
    heap.sort((a, b) => a[0] - b[0]);
    const [d, u] = heap.shift()!;
    if (d > dist[u]) continue;
    for (const [v, w] of adj.get(u) ?? []) {
      if (dist[u] + w < dist[v]) {
        dist[v] = dist[u] + w;
        heap.push([dist[v], v]);
      }
    }
  }
  return dist;
}

export function johnsonAllPairs(
  n: number,
  edges: Edge[]
): number[][] | null {
  // Add virtual node q (index n) with 0-weight edges to all nodes
  const augEdges: Edge[] = [...edges];
  for (let i = 0; i < n; i++) augEdges.push([n, i, 0]);

  const h = bellmanFord(n + 1, augEdges, n);
  if (h === null) return null; // negative cycle

  // Reweight edges: w'(u,v) = w(u,v) + h[u] - h[v]
  const adj = new Map<number, [number, number][]>();
  for (let i = 0; i < n; i++) adj.set(i, []);
  for (const [u, v, w] of edges) {
    const rw = w + h[u] - h[v];
    adj.get(u)!.push([v, rw]);
  }

  const result: number[][] = [];
  for (let u = 0; u < n; u++) {
    const dist = dijkstra(n, adj, u);
    // Restore original distances
    result.push(dist.map((d, v) => (d === Infinity ? Infinity : d - h[u] + h[v])));
  }
  return result;
}
