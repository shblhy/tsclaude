/**
 * Gomory-Hu Tree: precomputes all-pairs max flow (min cut) in O(n) max flow calls.
 * Supports query for minimum cut between any pair of nodes in O(n).
 */
interface FlowEdge {
  to: number;
  cap: number;
  rev: number;
}

function maxFlowDinic(
  graph: FlowEdge[][],
  s: number,
  t: number,
  n: number
): number {
  const level = new Array<number>(n);
  const iter = new Array<number>(n);

  const bfs = (): boolean => {
    level.fill(-1);
    level[s] = 0;
    const q: number[] = [s];
    let qi = 0;
    while (qi < q.length) {
      const v = q[qi++];
      for (const e of graph[v]) {
        if (e.cap > 0 && level[e.to] < 0) {
          level[e.to] = level[v] + 1;
          q.push(e.to);
        }
      }
    }
    return level[t] >= 0;
  };

  const dfs = (v: number, f: number): number => {
    if (v === t) return f;
    for (; iter[v] < graph[v].length; iter[v]++) {
      const e = graph[v][iter[v]];
      if (e.cap > 0 && level[v] < level[e.to]) {
        const d = dfs(e.to, Math.min(f, e.cap));
        if (d > 0) {
          e.cap -= d;
          graph[e.to][e.rev].cap += d;
          return d;
        }
      }
    }
    return 0;
  };

  let flow = 0;
  while (bfs()) {
    iter.fill(0);
    let f: number;
    while ((f = dfs(s, Infinity)) > 0) flow += f;
  }
  return flow;
}

export class GomoryHuTree {
  private n: number;
  private edges: [number, number, number][];  // [u, v, cap]
  private treeParent: number[];
  private treeFlow: number[];

  constructor(n: number) {
    this.n = n;
    this.edges = [];
    this.treeParent = Array.from({ length: n }, (_, i) => (i === 0 ? 0 : 0));
    this.treeFlow = new Array<number>(n).fill(0);
  }

  addEdge(u: number, v: number, cap: number): void {
    this.edges.push([u, v, cap]);
  }

  build(): void {
    const n = this.n;
    this.treeParent = new Array<number>(n).fill(0);
    this.treeFlow = new Array<number>(n).fill(0);

    for (let i = 1; i < n; i++) {
      // Build residual graph
      const graph: FlowEdge[][] = Array.from({ length: n }, () => []);
      for (const [u, v, cap] of this.edges) {
        graph[u].push({ to: v, cap, rev: graph[v].length });
        graph[v].push({ to: u, cap, rev: graph[u].length - 1 });
      }
      const p = this.treeParent[i];
      const f = maxFlowDinic(graph, i, p, n);
      this.treeFlow[i] = f;

      // Update parents of nodes j > i that share parent p
      for (let j = i + 1; j < n; j++) {
        // Check if j is on same side as i in the min cut
        const reachable = new Array<boolean>(n).fill(false);
        const q: number[] = [i];
        reachable[i] = true;
        let qi = 0;
        while (qi < q.length) {
          const v = q[qi++];
          for (const e of graph[v]) {
            if (e.cap > 0 && !reachable[e.to]) {
              reachable[e.to] = true;
              q.push(e.to);
            }
          }
        }
        if (this.treeParent[j] === p && reachable[j]) {
          this.treeParent[j] = i;
          this.treeFlow[j] = f;
        }
      }
    }
  }

  /** Returns the min cut value between nodes s and t. */
  minCut(s: number, t: number): number {
    // Walk path from s to t in the tree, find minimum flow
    let minF = Infinity;
    let cur = s;
    // Use parent pointers to find path
    const visited = new Array<boolean>(this.n).fill(false);
    // BFS from s to t in the tree
    const parent = new Array<number>(this.n).fill(-1);
    const q: number[] = [s];
    visited[s] = true;
    let qi = 0;
    // Build adjacency for tree
    const treeAdj: [number, number][][] = Array.from({ length: this.n }, () => []);
    for (let i = 1; i < this.n; i++) {
      treeAdj[i].push([this.treeParent[i], this.treeFlow[i]]);
      treeAdj[this.treeParent[i]].push([i, this.treeFlow[i]]);
    }
    // BFS to find path
    const flowOnPath = new Array<number>(this.n).fill(Infinity);
    while (qi < q.length) {
      const v = q[qi++];
      if (v === t) break;
      for (const [u, f] of treeAdj[v]) {
        if (!visited[u]) {
          visited[u] = true;
          parent[u] = v;
          flowOnPath[u] = Math.min(flowOnPath[v], f);
          q.push(u);
        }
      }
    }
    return flowOnPath[t] === Infinity ? 0 : flowOnPath[t];
  }
}
