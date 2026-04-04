// Disjoint Set Forest: union by rank + path compression, O(α(n)) per operation

export class DisjointSetForest {
  private parent: Int32Array;
  private rank: Uint8Array;
  private _size: Uint32Array;
  private components: number;

  constructor(n: number) {
    this.parent = new Int32Array(n).map((_, i) => i);
    this.rank = new Uint8Array(n);
    this._size = new Uint32Array(n).fill(1);
    this.components = n;
  }

  find(x: number): number {
    while (this.parent[x] !== x) {
      this.parent[x] = this.parent[this.parent[x]]; // path halving
      x = this.parent[x];
    }
    return x;
  }

  union(x: number, y: number): boolean {
    const rx = this.find(x), ry = this.find(y);
    if (rx === ry) return false;
    if (this.rank[rx] < this.rank[ry]) {
      this.parent[rx] = ry;
      this._size[ry] += this._size[rx];
    } else if (this.rank[rx] > this.rank[ry]) {
      this.parent[ry] = rx;
      this._size[rx] += this._size[ry];
    } else {
      this.parent[ry] = rx;
      this._size[rx] += this._size[ry];
      this.rank[rx]++;
    }
    this.components--;
    return true;
  }

  connected(x: number, y: number): boolean {
    return this.find(x) === this.find(y);
  }

  componentCount(): number { return this.components; }

  size(root: number): number { return this._size[this.find(root)]; }
}
