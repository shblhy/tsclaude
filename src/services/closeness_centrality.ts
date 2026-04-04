/**
 * Closeness centrality for unweighted undirected graphs.
 * C(v) = (reachable - 1)^2 / ((n-1) * sum_of_distances)
 * Wasserman-Faust normalisation handles disconnected components.
 */
export function closenessCentrality(n: number, adj: number[][]): number[] {
  return Array.from({ length: n }, (_, s) => {
    const dist = bfs(s, n, adj);
    let sum = 0;
    let reachable = 0;
    for (let v = 0; v < n; v++) {
      if (v !== s && dist[v] >= 0) {
        sum += dist[v];
        reachable++;
      }
    }
    if (reachable === 0 || sum === 0) return 0;
    // Normalised for disconnected graphs
    return (reachable * reachable) / ((n - 1) * sum);
  });
}

function bfs(s: number, n: number, adj: number[][]): number[] {
  const dist = new Array(n).fill(-1);
  dist[s] = 0;
  const queue = [s];
  let head = 0;
  while (head < queue.length) {
    const v = queue[head++];
    for (const w of adj[v]) {
      if (dist[w] < 0) {
        dist[w] = dist[v] + 1;
        queue.push(w);
      }
    }
  }
  return dist;
}
