/**
 * Brandes algorithm for betweenness centrality in unweighted undirected graphs.
 * O(VE) time. Returns normalised scores divided by (n-1)(n-2)/2 for undirected.
 */
export function betweennessCentrality(n: number, adj: number[][]): number[] {
  const cb = new Array(n).fill(0);

  for (let s = 0; s < n; s++) {
    const stack: number[] = [];
    const pred: number[][] = Array.from({ length: n }, () => []);
    const sigma = new Array(n).fill(0);
    sigma[s] = 1;
    const dist = new Array(n).fill(-1);
    dist[s] = 0;
    const queue: number[] = [s];
    let head = 0;

    while (head < queue.length) {
      const v = queue[head++];
      stack.push(v);
      for (const w of adj[v]) {
        if (dist[w] < 0) {
          queue.push(w);
          dist[w] = dist[v] + 1;
        }
        if (dist[w] === dist[v] + 1) {
          sigma[w] += sigma[v];
          pred[w].push(v);
        }
      }
    }

    const delta = new Array(n).fill(0);
    while (stack.length > 0) {
      const w = stack.pop()!;
      for (const v of pred[w]) {
        delta[v] += (sigma[v] / sigma[w]) * (1 + delta[w]);
      }
      if (w !== s) cb[w] += delta[w];
    }
  }

  // Normalise for undirected graph: divide by (n-1)(n-2)
  const norm = n > 2 ? (n - 1) * (n - 2) : 1;
  return cb.map(v => v / norm);
}
