/**
 * Minimum Cost Maximum Flow using SPFA (Bellman-Ford based) augmentation.
 * Also known as Successive Shortest Paths algorithm with SPFA.
 * Time complexity: O(V * E * maxFlow) in worst case.
 * Supports negative cost edges (but no negative cycles).
 */

interface FlowEdge {
  to: number;
  cap: number;
  cost: number;
  flow: number;
  rev: number; // index of reverse edge in adj[to]
}

export class MinCostFlowEK {
  private n: number;
  private adj: FlowEdge[][];

  constructor(n: number) {
    this.n = n;
    this.adj = Array.from({ length: n }, () => []);
  }

  /**
   * Add directed edge from u to v with capacity cap and cost cost.
   */
  addEdge(u: number, v: number, cap: number, cost: number): void {
    const uIdx = this.adj[u].length;
    const vIdx = this.adj[v].length;
    this.adj[u].push({ to: v, cap, cost, flow: 0, rev: vIdx });
    this.adj[v].push({ to: u, cap: 0, cost: -cost, flow: 0, rev: uIdx });
  }

  /**
   * Find shortest path from source to sink using SPFA (handles negative costs).
   * Returns distance array and predecessor info.
   */
  private spfa(
    source: number,
    sink: number
  ): {
    dist: number[];
    prevNode: number[];
    prevEdge: number[];
    inQueue: boolean;
  } | null {
    const INF = Infinity;
    const dist = new Array(this.n).fill(INF);
    const prevNode = new Array(this.n).fill(-1);
    const prevEdge = new Array(this.n).fill(-1);
    const inQueue = new Array(this.n).fill(false);

    dist[source] = 0;
    const queue: number[] = [source];
    inQueue[source] = true;

    while (queue.length > 0) {
      const u = queue.shift()!;
      inQueue[u] = false;

      for (let i = 0; i < this.adj[u].length; i++) {
        const e = this.adj[u][i];
        if (e.cap > e.flow && dist[u] + e.cost < dist[e.to]) {
          dist[e.to] = dist[u] + e.cost;
          prevNode[e.to] = u;
          prevEdge[e.to] = i;
          if (!inQueue[e.to]) {
            queue.push(e.to);
            inQueue[e.to] = true;
          }
        }
      }
    }

    if (dist[sink] === INF) return null;
    return { dist, prevNode, prevEdge, inQueue };
  }

  /**
   * Compute minimum cost flow from source to sink with at most maxFlow units.
   * Returns { flow: total flow sent, cost: total minimum cost }.
   */
  minCostFlow(
    source: number,
    sink: number,
    maxFlow: number
  ): { flow: number; cost: number } {
    let totalFlow = 0;
    let totalCost = 0;

    while (totalFlow < maxFlow) {
      const result = this.spfa(source, sink);
      if (!result) break;

      const { prevNode, prevEdge } = result;

      // Find max flow along augmenting path
      let pushFlow = maxFlow - totalFlow;
      let v = sink;
      while (v !== source) {
        const u = prevNode[v];
        const ei = prevEdge[v];
        pushFlow = Math.min(pushFlow, this.adj[u][ei].cap - this.adj[u][ei].flow);
        v = u;
      }

      // Augment along path
      v = sink;
      while (v !== source) {
        const u = prevNode[v];
        const ei = prevEdge[v];
        this.adj[u][ei].flow += pushFlow;
        this.adj[v][this.adj[u][ei].rev].flow -= pushFlow;
        totalCost += pushFlow * this.adj[u][ei].cost;
        v = u;
      }

      totalFlow += pushFlow;
    }

    return { flow: totalFlow, cost: totalCost };
  }
}
