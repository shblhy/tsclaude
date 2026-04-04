/**
 * CentroidDecomposition 点分治/重心分解
 * - 将树分解为以重心为根的层次结构
 * - 用于解决树上路径统计问题
 */

export class CentroidDecomposition {
  private removed: boolean[];
  private subtreeSize: number[];
  private centroidParent: number[];
  private adj: number[][];
  private n: number;

  constructor(adj: number[][]) {
    this.n = adj.length;
    this.adj = adj;
    this.removed = new Array(this.n).fill(false);
    this.subtreeSize = new Array(this.n).fill(0);
    this.centroidParent = new Array(this.n).fill(-1);
    if (this.n > 0) this.build(0, -1);
  }

  private calcSize(v: number, p: number): number {
    this.subtreeSize[v] = 1;
    for (const u of this.adj[v]) {
      if (u !== p && !this.removed[u]) {
        this.subtreeSize[v] += this.calcSize(u, v);
      }
    }
    return this.subtreeSize[v];
  }

  private findCentroid(v: number, p: number, treeSize: number): number {
    for (const u of this.adj[v]) {
      if (u !== p && !this.removed[u] && this.subtreeSize[u] > treeSize / 2) {
        return this.findCentroid(u, v, treeSize);
      }
    }
    return v;
  }

  private build(v: number, parent: number): void {
    const sz = this.calcSize(v, -1);
    const centroid = this.findCentroid(v, -1, sz);
    this.centroidParent[centroid] = parent;
    this.removed[centroid] = true;
    for (const u of this.adj[centroid]) {
      if (!this.removed[u]) {
        this.build(u, centroid);
      }
    }
  }

  getCentroidParent(v: number): number { return this.centroidParent[v]; }

  // Get all centroid ancestors of v
  getCentroidPath(v: number): number[] {
    const path: number[] = [v];
    let cur = this.centroidParent[v];
    while (cur !== -1) {
      path.push(cur);
      cur = this.centroidParent[cur];
    }
    return path;
  }
}
