/**
 * MaxFlowDinic - Dinic's algorithm for maximum flow.
 * Time complexity: O(V^2 * E), O(E * sqrt(V)) for unit graphs.
 * Uses BFS for level graph construction and DFS blocking flows.
 */

interface Edge {
  to: number;
  cap: number;
  rev: number; // index of reverse edge in adj[to]
}

export class Dinic {
  private adj: Edge[][];
  private level: number[];
  private iter: number[];

  constructor(n: number) {
    this.adj = Array.from({ length: n }, () => []);
    this.level = new Array(n).fill(-1);
    this.iter = new Array(n).fill(0);
  }

  addEdge(from: number, to: number, cap: number): void {
    this.adj[from].push({ to, cap, rev: this.adj[to].length });
    this.adj[to].push({ to: from, cap: 0, rev: this.adj[from].length - 1 });
  }

  private bfs(s: number, t: number): boolean {
    this.level.fill(-1);
    const queue: number[] = [s];
    this.level[s] = 0;
    let head = 0;
    while (head < queue.length) {
      const v = queue[head++];
      for (const e of this.adj[v]) {
        if (e.cap > 0 && this.level[e.to] < 0) {
          this.level[e.to] = this.level[v] + 1;
          queue.push(e.to);
        }
      }
    }
    return this.level[t] >= 0;
  }

  private dfs(v: number, t: number, f: number): number {
    if (v === t) return f;
    for (; this.iter[v] < this.adj[v].length; this.iter[v]++) {
      const e = this.adj[v][this.iter[v]];
      if (e.cap > 0 && this.level[v] < this.level[e.to]) {
        const d = this.dfs(e.to, t, Math.min(f, e.cap));
        if (d > 0) {
          e.cap -= d;
          this.adj[e.to][e.rev].cap += d;
          return d;
        }
      }
    }
    return 0;
  }

  maxFlow(s: number, t: number): number {
    let flow = 0;
    while (this.bfs(s, t)) {
      this.iter.fill(0);
      let d: number;
      while ((d = this.dfs(s, t, Infinity)) > 0) {
        flow += d;
      }
    }
    return flow;
  }
}
