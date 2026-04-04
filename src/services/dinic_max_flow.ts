/**
 * Dinic's Algorithm for maximum flow.
 * Time complexity: O(V^2 * E), on unit capacity graphs O(E * sqrt(V)).
 */
export class DinicMaxFlow {
  private n: number;
  private graph: { to: number; cap: number; rev: number }[][];

  constructor(n: number) {
    this.n = n;
    this.graph = Array.from({ length: n }, () => []);
  }

  addEdge(u: number, v: number, cap: number): void {
    this.graph[u].push({ to: v, cap, rev: this.graph[v].length });
    this.graph[v].push({ to: u, cap: 0, rev: this.graph[u].length - 1 });
  }

  private bfs(s: number, t: number, level: number[]): boolean {
    level.fill(-1);
    level[s] = 0;
    const queue: number[] = [s];
    let qi = 0;
    while (qi < queue.length) {
      const v = queue[qi++];
      for (const e of this.graph[v]) {
        if (e.cap > 0 && level[e.to] < 0) {
          level[e.to] = level[v] + 1;
          queue.push(e.to);
        }
      }
    }
    return level[t] >= 0;
  }

  private dfs(
    v: number,
    t: number,
    f: number,
    level: number[],
    iter: number[]
  ): number {
    if (v === t) return f;
    for (; iter[v] < this.graph[v].length; iter[v]++) {
      const e = this.graph[v][iter[v]];
      if (e.cap > 0 && level[v] < level[e.to]) {
        const d = this.dfs(e.to, t, Math.min(f, e.cap), level, iter);
        if (d > 0) {
          e.cap -= d;
          this.graph[e.to][e.rev].cap += d;
          return d;
        }
      }
    }
    return 0;
  }

  maxFlow(s: number, t: number): number {
    let flow = 0;
    const level = new Array<number>(this.n);
    while (this.bfs(s, t, level)) {
      const iter = new Array<number>(this.n).fill(0);
      let f: number;
      while ((f = this.dfs(s, t, Infinity, level, iter)) > 0) {
        flow += f;
      }
    }
    return flow;
  }
}
