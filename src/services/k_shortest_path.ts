/**
 * K Shortest Paths using Yen's Algorithm
 * Finds the k shortest simple paths from source to target in a directed graph.
 * Time complexity: O(k * n * (n + m * log n))
 */

interface Edge {
  to: number;
  cost: number;
}

interface Path {
  path: number[];
  cost: number;
}

export class KShortestPaths {
  private n: number;
  private adj: Edge[][];

  constructor(n: number) {
    this.n = n;
    this.adj = Array.from({ length: n }, () => []);
  }

  addEdge(from: number, to: number, cost: number): void {
    this.adj[from].push({ to, cost });
  }

  private dijkstra(
    source: number,
    target: number,
    excluded: Set<string>
  ): Path | null {
    const INF = Infinity;
    const dist = new Array(this.n).fill(INF);
    const prev: (number | null)[] = new Array(this.n).fill(null);
    const visited = new Set<number>();

    dist[source] = 0;
    // Simple priority queue using array (for small n)
    const pq: [number, number][] = [[0, source]]; // [dist, node]

    while (pq.length > 0) {
      pq.sort((a, b) => a[0] - b[0]);
      const [d, u] = pq.shift()!;
      if (visited.has(u)) continue;
      visited.add(u);
      if (u === target) break;

      for (const edge of this.adj[u]) {
        const key = `${u}-${edge.to}`;
        if (excluded.has(key)) continue;
        if (dist[u] + edge.cost < dist[edge.to]) {
          dist[edge.to] = dist[u] + edge.cost;
          prev[edge.to] = u;
          pq.push([dist[edge.to], edge.to]);
        }
      }
    }

    if (dist[target] === INF) return null;

    // Reconstruct path
    const path: number[] = [];
    let cur: number | null = target;
    while (cur !== null) {
      path.unshift(cur);
      cur = prev[cur];
    }

    return { path, cost: dist[target] };
  }

  private dijkstraFromNode(
    source: number,
    target: number,
    excludedNodes: Set<number>,
    excludedEdges: Set<string>
  ): Path | null {
    const INF = Infinity;
    const dist = new Array(this.n).fill(INF);
    const prev: (number | null)[] = new Array(this.n).fill(null);
    const visited = new Set<number>();

    dist[source] = 0;
    const pq: [number, number][] = [[0, source]];

    while (pq.length > 0) {
      pq.sort((a, b) => a[0] - b[0]);
      const [d, u] = pq.shift()!;
      if (visited.has(u)) continue;
      visited.add(u);

      for (const edge of this.adj[u]) {
        if (excludedNodes.has(edge.to) && edge.to !== target) continue;
        const key = `${u}-${edge.to}`;
        if (excludedEdges.has(key)) continue;
        if (dist[u] + edge.cost < dist[edge.to]) {
          dist[edge.to] = dist[u] + edge.cost;
          prev[edge.to] = u;
          pq.push([dist[edge.to], edge.to]);
        }
      }
    }

    if (dist[target] === INF) return null;

    const path: number[] = [];
    let cur: number | null = target;
    while (cur !== null) {
      path.unshift(cur);
      cur = prev[cur];
    }

    return { path, cost: dist[target] };
  }

  /**
   * Find k shortest simple paths from source to target using Yen's algorithm.
   */
  findKShortest(source: number, target: number, k: number): Path[] {
    const result: Path[] = [];
    const candidates: Path[] = [];

    // Find first shortest path
    const first = this.dijkstra(source, target, new Set());
    if (!first) return [];
    result.push(first);

    for (let i = 1; i < k; i++) {
      const prevPath = result[result.length - 1];

      // Iterate over spur nodes in previous path
      for (let j = 0; j < prevPath.path.length - 1; j++) {
        const spurNode = prevPath.path[j];
        const rootPath = prevPath.path.slice(0, j + 1);
        const rootCost = this.computePathCost(rootPath);

        const excludedEdges = new Set<string>();
        const excludedNodes = new Set<number>(rootPath.slice(0, -1));

        // Exclude edges used by previous k-shortest paths with same root
        for (const p of result) {
          if (p.path.length > j && this.arraysEqual(p.path.slice(0, j + 1), rootPath)) {
            const key = `${p.path[j]}-${p.path[j + 1]}`;
            excludedEdges.add(key);
          }
        }
        for (const p of candidates) {
          if (p.path.length > j && this.arraysEqual(p.path.slice(0, j + 1), rootPath)) {
            const key = `${p.path[j]}-${p.path[j + 1]}`;
            excludedEdges.add(key);
          }
        }

        // Find spur path
        const spurPath = this.dijkstraFromNode(
          spurNode,
          target,
          excludedNodes,
          excludedEdges
        );

        if (spurPath) {
          const totalPath = [...rootPath.slice(0, -1), ...spurPath.path];
          // Check for duplicates
          const totalCost = rootCost + spurPath.cost;
          const candidate: Path = { path: totalPath, cost: totalCost };
          if (!this.pathExists(candidates, candidate) && !this.pathExists(result, candidate)) {
            candidates.push(candidate);
          }
        }
      }

      if (candidates.length === 0) break;

      // Pick candidate with minimum cost
      candidates.sort((a, b) => a.cost - b.cost);
      result.push(candidates.shift()!);
    }

    return result;
  }

  private computePathCost(path: number[]): number {
    let cost = 0;
    for (let i = 0; i < path.length - 1; i++) {
      const u = path[i];
      const v = path[i + 1];
      const edge = this.adj[u].find((e) => e.to === v);
      if (edge) cost += edge.cost;
    }
    return cost;
  }

  private arraysEqual(a: number[], b: number[]): boolean {
    if (a.length !== b.length) return false;
    return a.every((v, i) => v === b[i]);
  }

  private pathExists(paths: Path[], candidate: Path): boolean {
    return paths.some((p) => this.arraysEqual(p.path, candidate.path));
  }
}
