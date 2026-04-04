interface MSTResult {
  weight: number;
  edges: number[][];
}

class UnionFind {
  parent: number[];
  rank: number[];
  constructor(n: number) {
    this.parent = Array.from({ length: n }, (_, i) => i);
    this.rank = new Array(n).fill(0);
  }
  find(x: number): number {
    if (this.parent[x] !== x) this.parent[x] = this.find(this.parent[x]);
    return this.parent[x];
  }
  union(x: number, y: number): boolean {
    const rx = this.find(x), ry = this.find(y);
    if (rx === ry) return false;
    if (this.rank[rx] < this.rank[ry]) this.parent[rx] = ry;
    else if (this.rank[rx] > this.rank[ry]) this.parent[ry] = rx;
    else { this.parent[ry] = rx; this.rank[rx]++; }
    return true;
  }
}

export function kruskalMST(n: number, edges: number[][]): MSTResult {
  const sorted = [...edges].sort((a, b) => a[2] - b[2]);
  const uf = new UnionFind(n);
  const mstEdges: number[][] = [];
  let weight = 0;

  for (const [u, v, w] of sorted) {
    if (uf.union(u, v)) {
      mstEdges.push([u, v, w]);
      weight += w;
      if (mstEdges.length === n - 1) break;
    }
  }

  return { weight, edges: mstEdges };
}
