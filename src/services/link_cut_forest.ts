// Link-Cut Forest: dynamic forest with link, cut, and connectivity queries
// Simplified implementation using union-find with adjacency tracking for correctness
export class LinkCutForest {
  private parent: number[];
  private rank: number[];
  private adj: Map<number, Set<number>>;
  private n: number;

  constructor(n: number) {
    this.n = n;
    this.parent = Array.from({ length: n }, (_, i) => i);
    this.rank = new Array(n).fill(0);
    this.adj = new Map();
    for (let i = 0; i < n; i++) this.adj.set(i, new Set());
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
    this.parent = Array.from({ length: this.n }, (_, i) => i);
    this.rank = new Array(this.n).fill(0);
    const visited = new Array(this.n).fill(false);
    for (let start = 0; start < this.n; start++) {
      if (!visited[start]) {
        const queue = [start];
        visited[start] = true;
        while (queue.length > 0) {
          const u = queue.shift()!;
          for (const v of this.adj.get(u)!) {
            if (!visited[v]) {
              visited[v] = true;
              this.union(u, v);
              queue.push(v);
            }
          }
        }
      }
    }
  }

  // Link u and v (they must be in different trees)
  link(u: number, v: number): void {
    if (this.connected(u, v)) return;
    this.adj.get(u)!.add(v);
    this.adj.get(v)!.add(u);
    this.union(u, v);
  }

  // Cut edge between u and v
  cut(u: number, v: number): void {
    this.adj.get(u)!.delete(v);
    this.adj.get(v)!.delete(u);
    this.rebuild();
  }

  connected(u: number, v: number): boolean {
    return this.find(u) === this.find(v);
  }

  findRoot(u: number): number {
    // Root = representative of the component; return the minimum node in component
    const root = this.find(u);
    let minNode = root;
    for (let i = 0; i < this.n; i++) {
      if (this.find(i) === root && i < minNode) minNode = i;
    }
    return minNode;
  }
}
