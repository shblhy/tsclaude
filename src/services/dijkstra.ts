export function dijkstra(n: number, graph: Map<number, [number, number][]>, src: number): number[] {
  const dist = new Array(n).fill(Infinity);
  dist[src] = 0;
  const visited = new Set<number>();
  const pq: [number, number][] = [[0, src]];
  while (pq.length) {
    pq.sort((a, b) => a[0] - b[0]);
    const [d, u] = pq.shift()!;
    if (visited.has(u)) continue;
    visited.add(u);
    for (const [v, w] of (graph.get(u) || [])) {
      if (dist[u] + w < dist[v]) { dist[v] = dist[u] + w; pq.push([dist[v], v]); }
    }
  }
  return dist;
}
