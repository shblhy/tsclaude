/**
 * LowestCommonAncestor 最近公共祖先
 * - 基于二进制提升(Binary Lifting)算法
 * - 预处理O(n log n)，查询O(log n)
 */

export class LowestCommonAncestor {
  private LOG: number;
  private up: number[][];
  private depth: number[];
  private n: number;

  constructor(private adj: number[][], root: number = 0) {
    this.n = adj.length;
    this.LOG = Math.ceil(Math.log2(this.n + 1)) + 1;
    this.depth = new Array(this.n).fill(0);
    this.up = Array.from({ length: this.n }, () => new Array(this.LOG).fill(-1));
    this.dfs(root, -1, 0);
  }

  private dfs(v: number, parent: number, d: number): void {
    this.up[v][0] = parent === -1 ? v : parent;
    this.depth[v] = d;
    for (let k = 1; k < this.LOG; k++) {
      this.up[v][k] = this.up[this.up[v][k-1]][k-1];
    }
    for (const u of this.adj[v]) {
      if (u !== parent) this.dfs(u, v, d + 1);
    }
  }

  lca(u: number, v: number): number {
    if (this.depth[u] < this.depth[v]) [u, v] = [v, u];
    let diff = this.depth[u] - this.depth[v];
    for (let k = 0; k < this.LOG; k++) {
      if ((diff >> k) & 1) u = this.up[u][k];
    }
    if (u === v) return u;
    for (let k = this.LOG - 1; k >= 0; k--) {
      if (this.up[u][k] !== this.up[v][k]) {
        u = this.up[u][k];
        v = this.up[v][k];
      }
    }
    return this.up[u][0];
  }

  getDepth(v: number): number { return this.depth[v]; }
}
