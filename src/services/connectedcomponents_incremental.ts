export class IncrementalConnectivity {
  private parent: number[];
  private rank: number[];
  private size: number[];
  private numComponents: number;

  constructor(n: number) {
    this.parent = Array.from({ length: n }, (_, i) => i);
    this.rank = new Array(n).fill(0);
    this.size = new Array(n).fill(1);
    this.numComponents = n;
  }

  private find(x: number): number {
    if (this.parent[x] !== x) this.parent[x] = this.find(this.parent[x]);
    return this.parent[x];
  }

  addEdge(u: number, v: number): boolean {
    const ru = this.find(u), rv = this.find(v);
    if (ru === rv) return false;
    
    if (this.rank[ru] < this.rank[rv]) {
      this.parent[ru] = rv;
      this.size[rv] += this.size[ru];
    } else if (this.rank[ru] > this.rank[rv]) {
      this.parent[rv] = ru;
      this.size[ru] += this.size[rv];
    } else {
      this.parent[rv] = ru;
      this.size[ru] += this.size[rv];
      this.rank[ru]++;
    }
    this.numComponents--;
    return true;
  }

  connected(u: number, v: number): boolean {
    return this.find(u) === this.find(v);
  }

  componentSize(u: number): number {
    return this.size[this.find(u)];
  }

  components(): number {
    return this.numComponents;
  }
}
