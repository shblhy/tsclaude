/**
 * Network Simplex Flow
 * Min-cost max-flow using successive shortest paths with SPFA (Bellman-Ford based).
 * This implements the "network simplex" style min-cost flow via SPFA potential optimization.
 */

interface Edge {
  to: number;
  cap: number;
  cost: number;
  flow: number;
}

export class NetworkSimplexFlow {
  private n: number;
  private graph: Edge[][];
  private edgeIdx: [number, number][];

  constructor(n: number) {
    this.n = n;
    this.graph = Array.from({ length: n }, () => []);
    this.edgeIdx = [];
  }

  addEdge(from: number, to: number, cap: number, cost: number): number {
    const idx = this.edgeIdx.length;
    this.graph[from].push({ to, cap, cost, flow: 0 });
    this.graph[to].push({ to: from, cap: 0, cost: -cost, flow: 0 });
    this.edgeIdx.push([from, this.graph[from].length - 1]);
    return idx;
  }

  private spfa(s: number, t: number, dist: number[], prevv: number[], preve: number[]): boolean {
    const INF = 1e18;
    dist.fill(INF);
    dist[s] = 0;
    const inQueue = new Array(this.n).fill(false);
    const queue: number[] = [s];
    inQueue[s] = true;

    while (queue.length > 0) {
      const v = queue.shift()!;
      inQueue[v] = false;
      for (let i = 0; i < this.graph[v].length; i++) {
        const e = this.graph[v][i];
        if (e.cap > e.flow && dist[v] + e.cost < dist[e.to]) {
          dist[e.to] = dist[v] + e.cost;
          prevv[e.to] = v;
          preve[e.to] = i;
          if (!inQueue[e.to]) {
            inQueue[e.to] = true;
            queue.push(e.to);
          }
        }
      }
    }
    return dist[t] < INF;
  }

  minCostFlow(s: number, t: number, maxFlow: number): { flow: number; cost: number } {
    let flow = 0;
    let cost = 0;
    const dist = new Array(this.n).fill(0);
    const prevv = new Array(this.n).fill(-1);
    const preve = new Array(this.n).fill(-1);

    while (flow < maxFlow && this.spfa(s, t, dist, prevv, preve)) {
      // Find max flow along shortest path
      let d = maxFlow - flow;
      let v = t;
      while (v !== s) {
        d = Math.min(d, this.graph[prevv[v]][preve[v]].cap - this.graph[prevv[v]][preve[v]].flow);
        v = prevv[v];
      }
      // Augment along path
      v = t;
      while (v !== s) {
        this.graph[prevv[v]][preve[v]].flow += d;
        const rev = this.graph[prevv[v]][preve[v]];
        // Find reverse edge
        for (const re of this.graph[rev.to]) {
          if (re.to === prevv[v] && re.cost === -rev.cost) {
            re.flow -= d;
            break;
          }
        }
        v = prevv[v];
      }
      flow += d;
      cost += d * dist[t];
    }
    return { flow, cost };
  }
}
