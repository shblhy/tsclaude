/**
 * Primal-Dual Algorithm for Min-Cost Flow
 * Uses the primal-dual method: start with dual-feasible solution (all potentials 0
 * for non-negative costs), find admissible (0 reduced cost) augmenting paths,
 * and update potentials to open new admissible edges.
 *
 * This is equivalent to successive shortest paths with Johnson reweighting,
 * but framed as primal-dual LP approach.
 * Time complexity: O(V * E * log V) using Dijkstra with potentials.
 */

interface Edge {
  to: number;
  cap: number;
  cost: number;
  flow: number;
  rev: number;
}

export class PrimalDualFlow {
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

  /**
   * Dijkstra with Johnson potentials to find shortest path.
   * Returns distances and predecessor info.
   */
  private dijkstra(
    s: number,
    h: number[]
  ): { dist: number[]; prevv: number[]; preve: number[] } {
    const INF = 1e15;
    const dist = new Array(this.n).fill(INF);
    const prevv = new Array(this.n).fill(-1);
    const preve = new Array(this.n).fill(-1);
    dist[s] = 0;

    // Simple binary heap priority queue: [dist, node]
    const pq: [number, number][] = [[0, s]];

    while (pq.length > 0) {
      // Extract min
      let minIdx = 0;
      for (let i = 1; i < pq.length; i++) {
        if (pq[i][0] < pq[minIdx][0]) minIdx = i;
      }
      const [d, v] = pq[minIdx];
      pq.splice(minIdx, 1);

      if (d > dist[v] + 1e-10) continue;

      for (let i = 0; i < this.graph[v].length; i++) {
        const e = this.graph[v][i];
        if (e.cap > e.flow) {
          // Reduced cost (non-negative due to Johnson potentials)
          const rc = e.cost + h[v] - h[e.to];
          const nd = dist[v] + rc;
          if (nd < dist[e.to] - 1e-10) {
            dist[e.to] = nd;
            prevv[e.to] = v;
            preve[e.to] = i;
            pq.push([nd, e.to]);
          }
        }
      }
    }

    return { dist, prevv, preve };
  }

  /**
   * Solve min-cost flow from s to t with demand maxFlow.
   * Assumes all edge costs >= 0 (no negative cycles).
   */
  solve(s: number, t: number, maxFlow: number): { flow: number; cost: number } {
    let flow = 0;
    let cost = 0;
    const INF = 1e15;

    // Johnson potentials h[v] (initially 0 for non-negative costs)
    const h = new Array(this.n).fill(0);

    while (flow < maxFlow) {
      const { dist, prevv, preve } = this.dijkstra(s, h);

      if (dist[t] >= INF / 2) break; // No augmenting path

      // Update Johnson potentials
      for (let v = 0; v < this.n; v++) {
        if (dist[v] < INF / 2) h[v] += dist[v];
      }

      // Find bottleneck capacity along shortest path
      let d = maxFlow - flow;
      let v = t;
      while (v !== s) {
        const pv = prevv[v];
        const ei = preve[v];
        d = Math.min(d, this.graph[pv][ei].cap - this.graph[pv][ei].flow);
        v = pv;
      }

      // Augment along shortest path
      v = t;
      while (v !== s) {
        const pv = prevv[v];
        const ei = preve[v];
        this.graph[pv][ei].flow += d;
        const rev = this.graph[pv][ei].rev;
        this.graph[v][rev].flow -= d;
        cost += d * this.graph[pv][ei].cost;
        v = pv;
      }

      flow += d;
    }

    return { flow, cost };
  }
}
