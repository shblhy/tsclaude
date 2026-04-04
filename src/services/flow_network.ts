/**
 * FlowNetwork - 最大流网络（Edmonds-Karp 算法）
 *
 * 使用 BFS 寻找增广路径的 Edmonds-Karp 实现：
 * - O(VE²) 时间复杂度
 * - 支持有向图的最大流计算
 * - 残差网络（residual graph）维护
 */

interface Edge {
  to: number;
  cap: number;
  rev: number; // index of reverse edge in adjacency list
}

export class FlowNetwork {
  private graph: Edge[][];

  constructor(n: number) {
    this.graph = Array.from({ length: n }, () => []);
  }

  /** 添加有向边 */
  addEdge(from: number, to: number, capacity: number): void {
    const g = this.graph;
    g[from].push({ to, cap: capacity, rev: g[to].length });
    g[to].push({ to: from, cap: 0, rev: g[from].length - 1 }); // reverse edge
  }

  /** 计算从 source 到 sink 的最大流（Edmonds-Karp） */
  maxFlow(source: number, sink: number): number {
    const n = this.graph.length;
    let flow = 0;

    while (true) {
      // BFS to find augmenting path
      const prev = new Array<[number, number] | null>(n).fill(null);
      const queue = [source];
      prev[source] = [-1, -1];

      outer: while (queue.length > 0) {
        const u = queue.shift()!;
        for (let i = 0; i < this.graph[u].length; i++) {
          const edge = this.graph[u][i];
          if (prev[edge.to] === null && edge.cap > 0) {
            prev[edge.to] = [u, i];
            if (edge.to === sink) break outer;
            queue.push(edge.to);
          }
        }
      }

      if (!prev[sink]) break; // no augmenting path

      // Find min capacity along the path
      let d = Infinity;
      let v = sink;
      while (v !== source) {
        const [u, i] = prev[v]!;
        d = Math.min(d, this.graph[u][i].cap);
        v = u;
      }

      // Update residual capacities
      v = sink;
      while (v !== source) {
        const [u, i] = prev[v]!;
        this.graph[u][i].cap -= d;
        this.graph[v][this.graph[u][i].rev].cap += d;
        v = u;
      }

      flow += d;
    }

    return flow;
  }
}
