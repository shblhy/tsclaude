// Dynamic Connectivity: supports edge insertion and deletion with connectivity queries
// Uses adjacency tracking with Union-Find for insertions and BFS for reconnection after deletion
export class DynamicConnectivity {
  private parent: number[];
  private rank: number[];
  private edgeCounts: Map<string, number>;
  private adj: Map<number, Set<number>>;
  private n: number;

  constructor(n: number) {
    this.n = n;
    this.parent = Array.from({ length: n }, (_, i) => i);
    this.rank = new Array(n).fill(0);
    this.edgeCounts = new Map();
    this.adj = new Map();
    for (let i = 0; i < n; i++) this.adj.set(i, new Set());
  }

  private edgeKey(u: number, v: number): string {
    return u < v ? `${u},${v}` : `${v},${u}`;
  }

  private find(x: number): number {
    while (this.parent[x] !== x) {
      this.parent[x] = this.parent[this.parent[x]];
      x = this.parent[x];
    }
    return x;
  }

  private union(x: number, y: number): void {
    const px = this.find(x), py = this.find(y);
    if (px === py) return;
    if (this.rank[px] < this.rank[py]) this.parent[px] = py;
    else if (this.rank[px] > this.rank[py]) this.parent[py] = px;
    else { this.parent[py] = px; this.rank[px]++; }
  }

  private rebuild(): void {
    // Rebuild Union-Find from scratch using adjacency list
    this.parent = Array.from({ length: this.n }, (_, i) => i);
    this.rank = new Array(this.n).fill(0);
    for (const [u, neighbors] of this.adj) {
      for (const v of neighbors) {
        this.union(u, v);
      }
    }
  }

  addEdge(u: number, v: number): void {
    const key = this.edgeKey(u, v);
    this.edgeCounts.set(key, (this.edgeCounts.get(key) || 0) + 1);
    this.adj.get(u)!.add(v);
    this.adj.get(v)!.add(u);
    this.union(u, v);
  }

  removeEdge(u: number, v: number): void {
    const key = this.edgeKey(u, v);
    const count = this.edgeCounts.get(key) || 0;
    if (count <= 1) {
      this.edgeCounts.delete(key);
      this.adj.get(u)!.delete(v);
      this.adj.get(v)!.delete(u);
    } else {
      this.edgeCounts.set(key, count - 1);
    }
    this.rebuild();
  }

  connected(u: number, v: number): boolean {
    return this.find(u) === this.find(v);
  }

  componentCount(): number {
    const roots = new Set<number>();
    for (let i = 0; i < this.n; i++) roots.add(this.find(i));
    return roots.size;
  }
}
