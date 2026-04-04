// Push-Relabel max flow: O(V^2 * sqrt(E)) with FIFO selection

interface Edge { to: number; cap: number; rev: number; }

export class PushRelabelFlow {
  private graph: Edge[][];
  private height: number[];
  private excess: number[];

  constructor(
    private n: number,
    private s: number,
    private t: number
  ) {
    this.graph = Array.from({ length: n }, () => []);
    this.height = new Array(n).fill(0);
    this.excess = new Array(n).fill(0);
  }

  addEdge(u: number, v: number, cap: number): void {
    this.graph[u].push({ to: v, cap, rev: this.graph[v].length });
    this.graph[v].push({ to: u, cap: 0, rev: this.graph[u].length - 1 });
  }

  maxflow(): number {
    const { n, s, t, graph, height, excess } = this;
    height[s] = n;
    excess[s] = Infinity;

    // Initial push from source
    for (const e of graph[s]) {
      if (e.cap > 0) {
        excess[e.to] += e.cap;
        graph[e.to][e.rev].cap += e.cap;
        excess[s] -= e.cap;
        e.cap = 0;
      }
    }

    const active: number[] = [];
    const inQueue = new Uint8Array(n);
    for (let v = 0; v < n; v++) {
      if (v !== s && v !== t && excess[v] > 0) {
        active.push(v);
        inQueue[v] = 1;
      }
    }

    const cur = new Int32Array(n);

    while (active.length > 0) {
      const u = active.shift()!;
      inQueue[u] = 0;

      while (excess[u] > 0) {
        if (cur[u] === graph[u].length) {
          // Relabel
          let minH = Infinity;
          for (const e of graph[u]) if (e.cap > 0) minH = Math.min(minH, height[e.to]);
          height[u] = minH + 1;
          cur[u] = 0;
        } else {
          const e = graph[u][cur[u]];
          if (e.cap > 0 && height[u] === height[e.to] + 1) {
            const flow = Math.min(excess[u], e.cap);
            e.cap -= flow;
            graph[e.to][e.rev].cap += flow;
            excess[u] -= flow;
            excess[e.to] += flow;
            if (e.to !== s && e.to !== t && !inQueue[e.to]) {
              active.push(e.to);
              inQueue[e.to] = 1;
            }
          } else {
            cur[u]++;
          }
        }
      }
    }

    return excess[t] === Infinity ? 0 : Math.max(0, excess[t]);
  }
}
