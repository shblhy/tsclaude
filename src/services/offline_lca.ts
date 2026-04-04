/**
 * OfflineLCA 离线LCA (Tarjan's offline LCA)
 * - 使用并查集批量处理LCA查询
 * - O(n alpha(n) + q)
 */

export class OfflineLCA {
  private parent: number[];
  private rank: number[];
  private ancestor: number[];
  private color: number[];
  private adj: number[][];
  private answers: number[];

  constructor(private n: number) {
    this.parent = Array.from({ length: n }, (_, i) => i);
    this.rank = new Array(n).fill(0);
    this.ancestor = Array.from({ length: n }, (_, i) => i);
    this.color = new Array(n).fill(0); // 0=white,1=gray,2=black
    this.adj = Array.from({ length: n }, () => []);
    this.answers = [];
  }

  addEdge(u: number, v: number): void {
    this.adj[u].push(v);
    this.adj[v].push(u);
  }

  private find(x: number): number {
    if (this.parent[x] !== x) this.parent[x] = this.find(this.parent[x]);
    return this.parent[x];
  }

  private union(x: number, y: number): void {
    const px = this.find(x), py = this.find(y);
    if (px === py) return;
    if (this.rank[px] < this.rank[py]) this.parent[px] = py;
    else if (this.rank[px] > this.rank[py]) this.parent[py] = px;
    else { this.parent[py] = px; this.rank[px]++; }
  }

  // Solve all queries at once using Tarjan's offline algorithm
  solve(queries: Array<[number, number]>, root = 0): number[] {
    const qAdj: Array<Array<[number, number]>> = Array.from({ length: this.n }, () => []);
    const result = new Array<number>(queries.length).fill(-1);
    for (let i = 0; i < queries.length; i++) {
      const [u, v] = queries[i];
      if (u === v) { result[i] = u; continue; }
      qAdj[u].push([v, i]);
      qAdj[v].push([u, i]);
    }
    this.dfs(root, -1, qAdj, result);
    return result;
  }

  private dfs(v: number, p: number, qAdj: Array<Array<[number, number]>>, result: number[]): void {
    this.ancestor[v] = v;
    this.color[v] = 1;
    for (const u of this.adj[v]) {
      if (u !== p && this.color[u] === 0) {
        this.dfs(u, v, qAdj, result);
        this.union(v, u);
        this.ancestor[this.find(v)] = v;
      }
    }
    for (const [u, qi] of qAdj[v]) {
      if (this.color[u] === 2) {
        result[qi] = this.ancestor[this.find(u)];
      }
    }
    this.color[v] = 2;
  }
}
