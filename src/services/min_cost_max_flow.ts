// Min-Cost Max-Flow using SPFA (Bellman-Ford based) successive shortest paths

interface Edge {
  to: number;
  cap: number;
  cost: number;
  rev: number; // index of reverse edge in graph[to]
}

export class MinCostMaxFlow {
  private graph: Edge[][];
  private n: number;

  constructor(n: number) {
    this.n = n;
    this.graph = Array.from({ length: n }, () => []);
  }

  addEdge(from: number, to: number, cap: number, cost: number): void {
    this.graph[from].push({ to, cap, cost, rev: this.graph[to].length });
    this.graph[to].push({ to: from, cap: 0, cost: -cost, rev: this.graph[from].length - 1 });
  }

  minCostFlow(s: number, t: number, maxFlow: number): { flow: number; cost: number } {
    let flow = 0;
    let cost = 0;
    while (flow < maxFlow) {
      // SPFA to find shortest path
      const dist = new Array(this.n).fill(Infinity);
      const inQueue = new Array(this.n).fill(false);
      const prevv = new Array(this.n).fill(-1);
      const preve = new Array(this.n).fill(-1);
      dist[s] = 0;
      const queue: number[] = [s];
      inQueue[s] = true;
      while (queue.length > 0) {
        const v = queue.shift()!;
        inQueue[v] = false;
        for (let i = 0; i < this.graph[v].length; i++) {
          const e = this.graph[v][i];
          if (e.cap > 0 && dist[v] + e.cost < dist[e.to]) {
            dist[e.to] = dist[v] + e.cost;
            prevv[e.to] = v;
            preve[e.to] = i;
            if (!inQueue[e.to]) {
              queue.push(e.to);
              inQueue[e.to] = true;
            }
          }
        }
      }
      if (dist[t] === Infinity) break;
      // Find bottleneck
      let d = maxFlow - flow;
      for (let v = t; v !== s; v = prevv[v]) {
        d = Math.min(d, this.graph[prevv[v]][preve[v]].cap);
      }
      // Augment
      for (let v = t; v !== s; v = prevv[v]) {
        const e = this.graph[prevv[v]][preve[v]];
        e.cap -= d;
        this.graph[v][e.rev].cap += d;
      }
      flow += d;
      cost += d * dist[t];
    }
    return { flow, cost };
  }
}
