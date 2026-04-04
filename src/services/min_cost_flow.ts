/** Min-Cost Max-Flow using SPFA (Bellman-Ford based shortest path augmentation).
 *  Returns [totalFlow, totalCost]. */
interface MCFEdge {
  to: number;
  cap: number;
  cost: number;
  rev: number;
}

export class MinCostFlow {
  private adj: MCFEdge[][];

  constructor(n: number) {
    this.adj = Array.from({ length: n }, () => []);
  }

  addEdge(from: number, to: number, cap: number, cost: number): void {
    this.adj[from].push({ to, cap, cost, rev: this.adj[to].length });
    this.adj[to].push({ to: from, cap: 0, cost: -cost, rev: this.adj[from].length - 1 });
  }

  /** Send at most maxFlow units from s to t at minimum cost. */
  minCostFlow(s: number, t: number, maxFlow: number): [number, number] {
    let flow = 0, cost = 0;
    const n = this.adj.length;

    while (flow < maxFlow) {
      // SPFA to find shortest (cheapest) path
      const dist = new Array(n).fill(Infinity);
      const inQueue = new Array(n).fill(false);
      const prevV = new Array(n).fill(-1);
      const prevE = new Array(n).fill(-1);
      dist[s] = 0;
      const queue = [s];
      inQueue[s] = true;

      while (queue.length > 0) {
        const u = queue.shift()!;
        inQueue[u] = false;
        for (let i = 0; i < this.adj[u].length; i++) {
          const e = this.adj[u][i];
          if (e.cap > 0 && dist[u] + e.cost < dist[e.to]) {
            dist[e.to] = dist[u] + e.cost;
            prevV[e.to] = u;
            prevE[e.to] = i;
            if (!inQueue[e.to]) {
              inQueue[e.to] = true;
              queue.push(e.to);
            }
          }
        }
      }

      if (dist[t] === Infinity) break;

      // Find max flow along shortest path
      let f = maxFlow - flow;
      for (let v = t; v !== s; v = prevV[v]) {
        f = Math.min(f, this.adj[prevV[v]][prevE[v]].cap);
      }

      // Update capacities
      for (let v = t; v !== s; v = prevV[v]) {
        const e = this.adj[prevV[v]][prevE[v]];
        e.cap -= f;
        this.adj[v][e.rev].cap += f;
      }

      flow += f;
      cost += f * dist[t];
    }

    return [flow, cost];
  }
}
