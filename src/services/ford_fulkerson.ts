/** Ford-Fulkerson max flow using BFS augmentation (Edmonds-Karp). O(VE^2). */
interface Edge {
  to: number;
  cap: number;
  rev: number; // index of reverse edge in adj[to]
}

export class FordFulkerson {
  private adj: Edge[][];

  constructor(n: number) {
    this.adj = Array.from({ length: n }, () => []);
  }

  addEdge(from: number, to: number, cap: number): void {
    this.adj[from].push({ to, cap, rev: this.adj[to].length });
    this.adj[to].push({ to: from, cap: 0, rev: this.adj[from].length - 1 });
  }

  maxFlow(source: number, sink: number): number {
    let flow = 0;
    while (true) {
      const path = this._bfs(source, sink);
      if (!path) break;
      // Find bottleneck
      let f = Infinity;
      for (let v = sink; v !== source; ) {
        const entry = path.get(v)!;
        f = Math.min(f, entry.edge.cap);
        v = entry.prev;
      }
      // Update capacities
      for (let v = sink; v !== source; ) {
        const entry = path.get(v)!;
        entry.edge.cap -= f;
        this.adj[v][entry.edge.rev].cap += f;
        v = entry.prev;
      }
      flow += f;
    }
    return flow;
  }

  private _bfs(s: number, t: number): Map<number, { edge: Edge; prev: number }> | null {
    const n = this.adj.length;
    const visited = new Array(n).fill(false);
    const prev = new Map<number, { edge: Edge; prev: number }>();
    const queue = [s];
    visited[s] = true;
    while (queue.length > 0) {
      const u = queue.shift()!;
      for (const e of this.adj[u]) {
        if (!visited[e.to] && e.cap > 0) {
          visited[e.to] = true;
          prev.set(e.to, { edge: e, prev: u });
          if (e.to === t) return prev;
          queue.push(e.to);
        }
      }
    }
    return null;
  }
}
