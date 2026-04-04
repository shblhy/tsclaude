/**
 * EulerTourTree 欧拉游览树
 * - 将树的DFS序映射到数组
 * - 支持子树查询和路径操作
 */

export class EulerTourTree {
  private tin: number[];
  private tout: number[];
  private order: number[];
  private timer = 0;

  constructor(private adj: number[][], root = 0) {
    const n = adj.length;
    this.tin = new Array(n).fill(0);
    this.tout = new Array(n).fill(0);
    this.order = [];
    this.dfs(root, -1);
  }

  private dfs(v: number, parent: number): void {
    this.tin[v] = this.timer++;
    this.order.push(v);
    for (const u of this.adj[v]) {
      if (u !== parent) this.dfs(u, v);
    }
    this.tout[v] = this.timer - 1;
  }

  // Is u an ancestor of v?
  isAncestor(u: number, v: number): boolean {
    return this.tin[u] <= this.tin[v] && this.tout[v] <= this.tout[u];
  }

  // Get subtree range [tin, tout] for node v
  subtreeRange(v: number): [number, number] {
    return [this.tin[v], this.tout[v]];
  }

  // Get DFS order array
  getOrder(): number[] { return [...this.order]; }
  getIn(v: number): number { return this.tin[v]; }
  getOut(v: number): number { return this.tout[v]; }
}
