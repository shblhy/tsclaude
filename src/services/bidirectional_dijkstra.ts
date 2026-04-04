// Bidirectional Dijkstra: searches from both source and target simultaneously

export class BidirectionalDijkstra {
  private fwd: Map<number, [number, number][]>; // forward adjacency
  private bwd: Map<number, [number, number][]>; // backward adjacency
  private n: number;

  constructor(n: number) {
    this.n = n;
    this.fwd = new Map();
    this.bwd = new Map();
    for (let i = 0; i < n; i++) {
      this.fwd.set(i, []);
      this.bwd.set(i, []);
    }
  }

  addEdge(from: number, to: number, weight: number): void {
    this.fwd.get(from)!.push([to, weight]);
    this.bwd.get(to)!.push([from, weight]);
  }

  shortestPath(s: number, t: number): number {
    if (s === t) return 0;
    const INF = Infinity;
    const distF = new Array(this.n).fill(INF);
    const distB = new Array(this.n).fill(INF);
    const visitedF = new Array(this.n).fill(false);
    const visitedB = new Array(this.n).fill(false);
    distF[s] = 0;
    distB[t] = 0;

    // Simple priority queue via sorted array
    const pqF: [number, number][] = [[0, s]];
    const pqB: [number, number][] = [[0, t]];
    let best = INF;

    const popMin = (pq: [number, number][]) => {
      let minIdx = 0;
      for (let i = 1; i < pq.length; i++) {
        if (pq[i][0] < pq[minIdx][0]) minIdx = i;
      }
      return pq.splice(minIdx, 1)[0];
    };

    while (pqF.length > 0 || pqB.length > 0) {
      // Forward step
      if (pqF.length > 0) {
        const [d, u] = popMin(pqF);
        if (d <= distF[u] && !visitedF[u]) {
          visitedF[u] = true;
          if (visitedB[u]) best = Math.min(best, distF[u] + distB[u]);
          for (const [v, w] of this.fwd.get(u)!) {
            if (distF[u] + w < distF[v]) {
              distF[v] = distF[u] + w;
              pqF.push([distF[v], v]);
            }
          }
        }
      }
      // Backward step
      if (pqB.length > 0) {
        const [d, u] = popMin(pqB);
        if (d <= distB[u] && !visitedB[u]) {
          visitedB[u] = true;
          if (visitedF[u]) best = Math.min(best, distF[u] + distB[u]);
          for (const [v, w] of this.bwd.get(u)!) {
            if (distB[u] + w < distB[v]) {
              distB[v] = distB[u] + w;
              pqB.push([distB[v], v]);
            }
          }
        }
      }
      // Termination: both queues exhausted or settled nodes cover all paths
      if (pqF.length === 0 && pqB.length === 0) break;
    }

    // Also scan all nodes for the meeting point
    for (let v = 0; v < this.n; v++) {
      if (distF[v] !== INF && distB[v] !== INF) {
        best = Math.min(best, distF[v] + distB[v]);
      }
    }
    return best;
  }
}
