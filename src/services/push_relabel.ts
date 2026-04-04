/**
 * Push-Relabel (Goldberg-Tarjan) algorithm for maximum flow.
 * Time complexity: O(V^2 * sqrt(E)) with highest-label selection.
 */
interface Edge {
  to: number;
  cap: number;
  rev: number;
}

export class PushRelabelMaxFlow {
  private n: number;
  private graph: Edge[][];

  constructor(n: number) {
    this.n = n;
    this.graph = Array.from({ length: n }, () => []);
  }

  addEdge(u: number, v: number, cap: number): void {
    this.graph[u].push({ to: v, cap, rev: this.graph[v].length });
    this.graph[v].push({ to: u, cap: 0, rev: this.graph[u].length - 1 });
  }

  maxFlow(s: number, t: number): number {
    const n = this.n;
    const height = new Array<number>(n).fill(0);
    const excess = new Array<number>(n).fill(0);
    const inQueue = new Array<boolean>(n).fill(false);

    // BFS to initialize heights from sink
    const bfsInit = (): void => {
      height.fill(n); // unreachable nodes get height n
      height[t] = 0;
      const q: number[] = [t];
      let qi = 0;
      while (qi < q.length) {
        const v = q[qi++];
        for (const e of this.graph[v]) {
          // Reverse edge exists from e.to back to v
          const rev = this.graph[e.to][e.rev];
          if (height[e.to] === n && rev.cap > 0) {
            height[e.to] = height[v] + 1;
            q.push(e.to);
          }
        }
      }
      height[s] = n;
    };

    bfsInit();

    // Push all edges from source
    for (const e of this.graph[s]) {
      if (e.cap > 0) {
        const flow = e.cap;
        excess[e.to] += flow;
        this.graph[e.to][e.rev].cap += flow;
        e.cap = 0;
      }
    }

    // FIFO push-relabel
    const queue: number[] = [];
    for (let v = 0; v < n; v++) {
      if (v !== s && v !== t && excess[v] > 0) {
        queue.push(v);
        inQueue[v] = true;
      }
    }

    let qi = 0;
    while (qi < queue.length) {
      const v = queue[qi++];
      inQueue[v] = false;

      // Discharge v
      while (excess[v] > 0) {
        let pushed = false;
        for (const e of this.graph[v]) {
          if (e.cap > 0 && height[v] === height[e.to] + 1) {
            const flow = Math.min(excess[v], e.cap);
            e.cap -= flow;
            this.graph[e.to][e.rev].cap += flow;
            excess[v] -= flow;
            excess[e.to] += flow;
            if (e.to !== s && e.to !== t && !inQueue[e.to]) {
              queue.push(e.to);
              inQueue[e.to] = true;
            }
            if (excess[v] === 0) break;
            pushed = true;
          }
        }
        if (excess[v] === 0) break;
        if (!pushed) {
          // Relabel
          let minH = 2 * n;
          for (const e of this.graph[v]) {
            if (e.cap > 0) minH = Math.min(minH, height[e.to]);
          }
          height[v] = minH + 1;
        }
      }
    }

    return Math.max(0, excess[t]);
  }
}
