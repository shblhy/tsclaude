// Disjoint Set Union with rollback support (union by rank, no path compression)
export class DisjointSetRollback {
  private parent: number[];
  private rank: number[];
  private history: { u: number; oldParentU: number; v: number; oldParentV: number; oldRankV: number }[];
  private _components: number;

  constructor(n: number) {
    this.parent = Array.from({ length: n }, (_, i) => i);
    this.rank = new Array(n).fill(0);
    this.history = [];
    this._components = n;
  }

  find(x: number): number {
    while (this.parent[x] !== x) x = this.parent[x];
    return x;
  }

  union(a: number, b: number): boolean {
    let u = this.find(a), v = this.find(b);
    if (u === v) return false;
    if (this.rank[u] > this.rank[v]) [u, v] = [v, u];
    this.history.push({ u, oldParentU: this.parent[u], v, oldParentV: this.parent[v], oldRankV: this.rank[v] });
    this.parent[u] = v;
    if (this.rank[u] === this.rank[v]) this.rank[v]++;
    this._components--;
    return true;
  }

  save(): number { return this.history.length; }

  rollback(snapshot: number): void {
    while (this.history.length > snapshot) {
      const { u, oldParentU, v, oldParentV, oldRankV } = this.history.pop()!;
      this.parent[u] = oldParentU;
      this.parent[v] = oldParentV;
      this.rank[v] = oldRankV;
      this._components++;
    }
  }

  connected(a: number, b: number): boolean { return this.find(a) === this.find(b); }
  components(): number { return this._components; }
}
