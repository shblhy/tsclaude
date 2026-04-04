// Euler Tour Tree: DFS in/out timestamps for subtree queries and ancestor checks

export class EulerTourTree {
  private n: number;
  private adj: number[][];
  private tin: number[];
  private tout: number[];
  private timer = 0;

  constructor(n: number) {
    this.n = n;
    this.adj = Array.from({ length: n }, () => []);
    this.tin = new Array(n).fill(0);
    this.tout = new Array(n).fill(0);
  }

  addEdge(u: number, v: number): void {
    this.adj[u].push(v);
    this.adj[v].push(u);
  }

  build(root: number): void {
    this.timer = 0;
    this._dfs(root, -1);
  }

  private _dfs(v: number, parent: number): void {
    this.tin[v] = this.timer++;
    for (const u of this.adj[v]) {
      if (u !== parent) this._dfs(u, v);
    }
    this.tout[v] = this.timer - 1;
  }

  // Returns [inTime, outTime] for node v
  getRange(v: number): [number, number] {
    return [this.tin[v], this.tout[v]];
  }

  // Check if u is an ancestor of v
  isAncestor(u: number, v: number): boolean {
    return this.tin[u] <= this.tin[v] && this.tout[v] <= this.tout[u];
  }

  // Get DFS order array (preorder)
  getDfsOrder(): number[] {
    const order = new Array(this.n);
    for (let i = 0; i < this.n; i++) order[this.tin[i]] = i;
    return order;
  }

  // Count nodes in subtree of v
  subtreeSize(v: number): number {
    return this.tout[v] - this.tin[v] + 1;
  }
}
