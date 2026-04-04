/** Euler Tour (DFS ordering) on a tree. Records in/out times for O(1) ancestor queries. */
export class EulerTour {
  private adj: number[][];
  inTime: number[];
  outTime: number[];
  tour: number[];
  private timer = 0;

  constructor(n: number) {
    this.adj = Array.from({ length: n }, () => []);
    this.inTime = new Array(n).fill(-1);
    this.outTime = new Array(n).fill(-1);
    this.tour = [];
  }

  addEdge(u: number, v: number): void {
    this.adj[u].push(v);
    this.adj[v].push(u);
  }

  build(root: number): void {
    this.timer = 0;
    this.tour = [];
    this._dfs(root, -1);
  }

  private _dfs(u: number, parent: number): void {
    this.inTime[u] = this.timer++;
    this.tour.push(u);
    for (const v of this.adj[u]) {
      if (v !== parent) this._dfs(v, u);
    }
    this.outTime[u] = this.timer++;
    this.tour.push(u);
  }

  /** Returns true if u is an ancestor of v (or u === v). */
  isAncestor(u: number, v: number): boolean {
    return this.inTime[u] <= this.inTime[v] && this.outTime[v] <= this.outTime[u];
  }

  /** Returns true if u and v are in the same subtree (u ancestor of v or vice versa). */
  inSameSubtree(u: number, v: number): boolean {
    return this.isAncestor(u, v) || this.isAncestor(v, u);
  }
}
