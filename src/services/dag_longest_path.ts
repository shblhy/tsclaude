interface LongestPathResult {
  length: number;
  path: number[];
}

export function dagLongestPath(
  n: number,
  edges: number[][]
): LongestPathResult {
  const adj: [number, number][][] = Array.from({ length: n }, () => []);
  const indegree = new Array(n).fill(0);

  for (const [u, v, w = 1] of edges) {
    adj[u].push([v, w]);
    indegree[v]++;
  }

  // Topological sort (Kahn's algorithm)
  const queue: number[] = [];
  for (let i = 0; i < n; i++) {
    if (indegree[i] === 0) queue.push(i);
  }

  const dist = new Array(n).fill(0);
  const prev = new Array(n).fill(-1);
  const topo: number[] = [];

  let head = 0;
  while (head < queue.length) {
    const u = queue[head++];
    topo.push(u);
    for (const [v, w] of adj[u]) {
      if (dist[u] + w > dist[v]) {
        dist[v] = dist[u] + w;
        prev[v] = u;
      }
      if (--indegree[v] === 0) queue.push(v);
    }
  }

  // Find max distance
  let maxDist = 0;
  let endNode = 0;
  for (let i = 0; i < n; i++) {
    if (dist[i] > maxDist) {
      maxDist = dist[i];
      endNode = i;
    }
  }

  // Reconstruct path
  const path: number[] = [];
  let cur = endNode;
  while (cur !== -1) {
    path.unshift(cur);
    cur = prev[cur];
  }

  return { length: maxDist, path };
}
