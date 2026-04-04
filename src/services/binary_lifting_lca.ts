/**
 * BinaryLiftingLCA 二进制提升LCA（独立实现）
 * - 专注于路径长度查询
 * - 预处理O(n log n)，距离查询O(log n)
 */

export class BinaryLiftingLCA {
  private LOG: number;
  private anc: number[][];
  private depth: number[];
  private dist: number[][];

  constructor(edges: Array<[number, number, number]>, n: number, root = 0) {
    this.LOG = Math.ceil(Math.log2(n + 2)) + 1;
    this.depth = new Array(n).fill(0);
    this.anc = Array.from({ length: n }, () => new Array(this.LOG).fill(root));
    this.dist = Array.from({ length: n }, () => new Array(this.LOG).fill(0));

    const adj: Array<Array<[number, number]>> = Array.from({ length: n }, () => []);
    for (const [u, v, w] of edges) {
      adj[u].push([v, w]);
      adj[v].push([u, w]);
    }

    this.dfs(adj, root, -1, 0);
  }

  private dfs(adj: Array<Array<[number, number]>>, v: number, p: number, d: number): void {
    this.depth[v] = d;
    for (let k = 1; k < this.LOG; k++) {
      this.anc[v][k] = this.anc[this.anc[v][k-1]][k-1];
      this.dist[v][k] = this.dist[v][k-1] + this.dist[this.anc[v][k-1]][k-1];
    }
    for (const [u, w] of adj[v]) {
      if (u !== p) {
        this.anc[u][0] = v;
        this.dist[u][0] = w;
        this.dfs(adj, u, v, d + 1);
      }
    }
  }

  lca(u: number, v: number): number {
    if (this.depth[u] < this.depth[v]) [u, v] = [v, u];
    let diff = this.depth[u] - this.depth[v];
    for (let k = 0; k < this.LOG; k++) if ((diff >> k) & 1) u = this.anc[u][k];
    if (u === v) return u;
    for (let k = this.LOG - 1; k >= 0; k--) {
      if (this.anc[u][k] !== this.anc[v][k]) { u = this.anc[u][k]; v = this.anc[v][k]; }
    }
    return this.anc[u][0];
  }

  pathDistance(u: number, v: number): number {
    let du = 0, dv = 0;
    let pu = u, pv = v;
    if (this.depth[pu] < this.depth[pv]) { [pu, pv] = [pv, pu]; [du, dv] = [dv, du]; }
    let diff = this.depth[pu] - this.depth[pv];
    for (let k = 0; k < this.LOG; k++) {
      if ((diff >> k) & 1) { du += this.dist[pu][k]; pu = this.anc[pu][k]; }
    }
    if (pu === pv) return du + dv;
    for (let k = this.LOG - 1; k >= 0; k--) {
      if (this.anc[pu][k] !== this.anc[pv][k]) {
        du += this.dist[pu][k]; pu = this.anc[pu][k];
        dv += this.dist[pv][k]; pv = this.anc[pv][k];
      }
    }
    return du + dv + this.dist[pu][0] + this.dist[pv][0];
  }
}
