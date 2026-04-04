// Centroid Decomposition: O(n log n) preprocessing for path queries on trees

export class CentroidDecomposition {
  private n: number;
  private adj: number[][];
  private sz: number[];
  private removed: boolean[];
  private pathCounts: Map<number, number> = new Map();

  constructor(n: number) {
    this.n = n;
    this.adj = Array.from({ length: n }, () => []);
    this.sz = new Array(n).fill(0);
    this.removed = new Array(n).fill(false);
  }

  addEdge(u: number, v: number): void {
    this.adj[u].push(v);
    this.adj[v].push(u);
  }

  private calcSize(v: number, p: number): number {
    this.sz[v] = 1;
    for (const u of this.adj[v]) {
      if (u !== p && !this.removed[u]) {
        this.sz[v] += this.calcSize(u, v);
      }
    }
    return this.sz[v];
  }

  // Public: call calcSize first to initialize sz
  findCentroid(v: number, p: number, treeSize: number): number {
    this.calcSize(v, p);
    return this._findCentroid(v, p, treeSize);
  }

  private _findCentroid(v: number, p: number, treeSize: number): number {
    for (const u of this.adj[v]) {
      if (u !== p && !this.removed[u] && this.sz[u] > treeSize / 2) {
        return this._findCentroid(u, v, treeSize);
      }
    }
    return v;
  }

  private getDistances(v: number, p: number, dist: number, dists: number[]): void {
    dists.push(dist);
    for (const u of this.adj[v]) {
      if (u !== p && !this.removed[u]) {
        this.getDistances(u, v, dist + 1, dists);
      }
    }
  }

  private decompose(v: number): void {
    const size = this.calcSize(v, -1);
    const centroid = this._findCentroid(v, -1, size);
    this.removed[centroid] = true;

    // Collect distances from centroid to all nodes in each subtree
    const subtrees: number[][] = [];
    for (const u of this.adj[centroid]) {
      if (!this.removed[u]) {
        const dists: number[] = [];
        this.getDistances(u, centroid, 1, dists);
        subtrees.push(dists);
      }
    }

    // Count paths through centroid using inclusion
    // All distances from centroid (including 0 for centroid itself)
    const merged: number[] = [0];
    for (const dists of subtrees) {
      for (const d2 of dists) {
        for (const d1 of merged) {
          const total = d1 + d2;
          if (total > 0) {
            this.pathCounts.set(total, (this.pathCounts.get(total) || 0) + 1);
          }
        }
      }
      for (const d of dists) merged.push(d);
    }

    // Recurse on subtrees
    for (const u of this.adj[centroid]) {
      if (!this.removed[u]) this.decompose(u);
    }
  }

  build(): void {
    this.decompose(0);
  }

  countPathsOfLength(len: number): number {
    return this.pathCounts.get(len) || 0;
  }
}
