/**
 * Cost Scaling Algorithm for Min-Cost Flow
 * Uses successive shortest path with Dijkstra + Johnson's reweighting (potentials).
 * The "cost scaling" here refers to using reduced costs with Johnson potentials
 * to ensure non-negative edge weights for efficient Dijkstra.
 * Time complexity: O(n * m * log(n)) per augmentation.
 */

interface Edge {
  to: number;
  cap: number;
  cost: number;
  flow: number;
  rev: number;
}

export class CostScalingFlow {
  private n: number;
  private graph: Edge[][];

  constructor(n: number) {
    this.n = n;
    this.graph = Array.from({ length: n }, () => []);
  }

  addEdge(from: number, to: number, cap: number, cost: number): void {
    this.graph[from].push({ to, cap, cost, flow: 0, rev: this.graph[to].length });
    this.graph[to].push({ to: from, cap: 0, cost: -cost, flow: 0, rev: this.graph[from].length - 1 });
  }

  private dijkstra(s: number, potential: number[]): { dist: number[]; prev: [number, number][] } {
    const INF = 1e18;
    const dist = new Array(this.n).fill(INF);
    const prev: [number, number][] = new Array(this.n).fill([-1, -1]);
    dist[s] = 0;

    // Priority queue: [dist, node]
    const pq: [number, number][] = [[0, s]];

    while (pq.length > 0) {
      pq.sort((a, b) => a[0] - b[0]);
      const [d, v] = pq.shift()!;
      if (d > dist[v] + 1e-12) continue;

      for (let i = 0; i < this.graph[v].length; i++) {
        const e = this.graph[v][i];
        if (e.cap > e.flow) {
          // Reduced cost: cost + potential[v] - potential[e.to]
          const reducedCost = e.cost + potential[v] - potential[e.to];
          const nd = dist[v] + reducedCost;
          if (nd < dist[e.to] - 1e-12) {
            dist[e.to] = nd;
            prev[e.to] = [v, i];
            pq.push([nd, e.to]);
          }
        }
      }
    }

    return { dist, prev };
  }

  minCostFlow(s: number, t: number, maxFlow: number): { flow: number; cost: number } {
    let flow = 0;
    let cost = 0;
    const INF = 1e18;

    // Johnson potential initialization (all zeros, first run uses SPFA if needed)
    // For non-negative costs, start with zeros
    const potential = new Array(this.n).fill(0);

    // Initialize potentials with Bellman-Ford if there are negative costs
    // Check if any edge has negative cost
    let hasNegative = false;
    for (let v = 0; v < this.n; v++) {
      for (const e of this.graph[v]) {
        if (e.cap > 0 && e.cost < 0) { hasNegative = true; break; }
      }
      if (hasNegative) break;
    }

    if (hasNegative) {
      // SPFA (Bellman-Ford) for initial potentials
      potential.fill(INF);
      potential[s] = 0;
      const inQueue = new Array(this.n).fill(false);
      const queue = [s];
      inQueue[s] = true;
      while (queue.length > 0) {
        const v = queue.shift()!;
        inQueue[v] = false;
        for (const e of this.graph[v]) {
          if (e.cap > e.flow && potential[v] + e.cost < potential[e.to]) {
            potential[e.to] = potential[v] + e.cost;
            if (!inQueue[e.to]) { inQueue[e.to] = true; queue.push(e.to); }
          }
        }
      }
      // Replace INF with 0
      for (let i = 0; i < this.n; i++) if (potential[i] === INF) potential[i] = 0;
    }

    while (flow < maxFlow) {
      const { dist, prev } = this.dijkstra(s, potential);
      if (dist[t] >= INF / 2) break; // No augmenting path

      // Update potentials
      for (let v = 0; v < this.n; v++) {
        if (dist[v] < INF / 2) potential[v] += dist[v];
      }

      // Find max augmenting flow
      let d = maxFlow - flow;
      let v = t;
      while (v !== s) {
        const [pv, ei] = prev[v];
        d = Math.min(d, this.graph[pv][ei].cap - this.graph[pv][ei].flow);
        v = pv;
      }

      // Augment
      v = t;
      while (v !== s) {
        const [pv, ei] = prev[v];
        this.graph[pv][ei].flow += d;
        this.graph[v][this.graph[pv][ei].rev].flow -= d;
        cost += d * this.graph[pv][ei].cost;
        v = pv;
      }
      flow += d;
    }

    return { flow, cost };
  }
}
