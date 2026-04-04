// Yen's k-shortest paths (simplified using Dijkstra repeated)
type Graph = [number, number][][]; // adj[u] = [[v, cost], ...]

function dijkstra(graph: Graph, src: number, dst: number): number {
  const n = graph.length;
  const dist = new Array(n).fill(Infinity);
  dist[src] = 0;
  const pq: [number, number][] = [[0, src]];
  
  while (pq.length > 0) {
    pq.sort((a, b) => a[0] - b[0]);
    const [d, u] = pq.shift()!;
    if (d > dist[u]) continue;
    for (const [v, w] of graph[u]) {
      if (dist[u] + w < dist[v]) {
        dist[v] = dist[u] + w;
        pq.push([dist[v], v]);
      }
    }
  }
  return dist[dst];
}

export function kShortestPaths(
  graph: Graph,
  src: number,
  dst: number,
  k: number
): number[] {
  const n = graph.length;
  const count = new Array(n).fill(0);
  const result: number[] = [];
  const pq: [number, number][] = [[0, src]];
  
  while (pq.length > 0 && result.length < k) {
    pq.sort((a, b) => a[0] - b[0]);
    const [cost, u] = pq.shift()!;
    count[u]++;
    
    if (count[u] > k) continue;
    if (u === dst) result.push(cost);
    if (result.length >= k) break;
    
    for (const [v, w] of graph[u]) {
      if (count[v] < k) {
        pq.push([cost + w, v]);
      }
    }
  }
  
  return result;
}
