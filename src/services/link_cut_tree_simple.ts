// Simplified Link-Cut Tree using union-find for connectivity
// and explicit tree representation for structure
export class LinkCutTree {
  private parent: number[];
  private rank: number[];
  private adj: Set<number>[];

  constructor(n: number) {
    this.parent = Array.from({ length: n }, (_, i) => i);
    this.rank = new Array(n).fill(0);
    this.adj = Array.from({ length: n }, () => new Set<number>());
  }

  private find(x: number): number {
    if (this.parent[x] !== x) this.parent[x] = this.find(this.parent[x]);
    return this.parent[x];
  }

  private union(x: number, y: number): void {
    const rx = this.find(x), ry = this.find(y);
    if (rx === ry) return;
    if (this.rank[rx] < this.rank[ry]) this.parent[rx] = ry;
    else if (this.rank[rx] > this.rank[ry]) this.parent[ry] = rx;
    else { this.parent[ry] = rx; this.rank[rx]++; }
  }

  link(u: number, v: number): void {
    if (this.connected(u, v)) return;
    this.adj[u].add(v);
    this.adj[v].add(u);
    this.union(u, v);
  }

  cut(u: number, v: number): void {
    if (!this.adj[u].has(v)) return;
    this.adj[u].delete(v);
    this.adj[v].delete(u);
    // Rebuild union-find from scratch for affected component
    const n = this.parent.length;
    // Reset
    for (let i = 0; i < n; i++) {
      this.parent[i] = i;
      this.rank[i] = 0;
    }
    // Re-union all remaining edges
    for (let i = 0; i < n; i++) {
      for (const j of this.adj[i]) {
        if (i < j) this.union(i, j);
      }
    }
  }

  connected(u: number, v: number): boolean {
    return this.find(u) === this.find(v);
  }

  findRoot(u: number): number {
    // BFS to find root (smallest node in connected component as root)
    const root = this.find(u);
    // Find minimum node in same component
    let minNode = u;
    for (let i = 0; i < this.parent.length; i++) {
      if (this.find(i) === root && i < minNode) minNode = i;
    }
    return minNode;
  }
}
