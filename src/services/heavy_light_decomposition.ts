// Heavy-Light Decomposition: decomposes a tree into chains for O(log^2 n) path queries

export class HeavyLightDecomposition {
  private n: number;
  private root: number;
  private values: number[];
  private adj: number[][];
  private parent: number[];
  private depth: number[];
  private sz: number[];
  private heavy: number[]; // heavy child
  private head: number[];  // chain head
  private pos: number[];   // position in BIT/segment tree
  private timer = 0;
  private bit: number[];

  constructor(n: number, root: number, values: number[]) {
    this.n = n;
    this.root = root;
    this.values = values;
    this.adj = Array.from({ length: n }, () => []);
    this.parent = new Array(n).fill(-1);
    this.depth = new Array(n).fill(0);
    this.sz = new Array(n).fill(0);
    this.heavy = new Array(n).fill(-1);
    this.head = new Array(n).fill(0);
    this.pos = new Array(n).fill(0);
    this.bit = new Array(n + 1).fill(0);
  }

  addEdge(u: number, v: number): void {
    this.adj[u].push(v);
    this.adj[v].push(u);
  }

  build(): void {
    this._dfs1(this.root, -1, 0);
    this._dfs2(this.root, this.root);
    // Initialize BIT with values
    for (let v = 0; v < this.n; v++) {
      this._bitUpdate(this.pos[v] + 1, this.values[v]);
    }
  }

  private _dfs1(v: number, p: number, d: number): void {
    this.parent[v] = p;
    this.depth[v] = d;
    this.sz[v] = 1;
    let maxSz = 0;
    for (const u of this.adj[v]) {
      if (u === p) continue;
      this._dfs1(u, v, d + 1);
      this.sz[v] += this.sz[u];
      if (this.sz[u] > maxSz) { maxSz = this.sz[u]; this.heavy[v] = u; }
    }
  }

  private _dfs2(v: number, h: number): void {
    this.head[v] = h;
    this.pos[v] = this.timer++;
    if (this.heavy[v] !== -1) this._dfs2(this.heavy[v], h);
    for (const u of this.adj[v]) {
      if (u === this.parent[v] || u === this.heavy[v]) continue;
      this._dfs2(u, u);
    }
  }

  private _bitUpdate(i: number, val: number): void {
    for (; i <= this.n; i += i & (-i)) this.bit[i] += val;
  }

  private _bitQuery(i: number): number {
    let s = 0;
    for (; i > 0; i -= i & (-i)) s += this.bit[i];
    return s;
  }

  private _bitRange(l: number, r: number): number {
    return this._bitQuery(r) - this._bitQuery(l - 1);
  }

  lca(u: number, v: number): number {
    while (this.head[u] !== this.head[v]) {
      if (this.depth[this.head[u]] < this.depth[this.head[v]]) [u, v] = [v, u];
      u = this.parent[this.head[u]];
    }
    return this.depth[u] < this.depth[v] ? u : v;
  }

  queryPath(u: number, v: number): number {
    let res = 0;
    while (this.head[u] !== this.head[v]) {
      if (this.depth[this.head[u]] < this.depth[this.head[v]]) [u, v] = [v, u];
      res += this._bitRange(this.pos[this.head[u]] + 1, this.pos[u] + 1);
      u = this.parent[this.head[u]];
    }
    if (this.depth[u] > this.depth[v]) [u, v] = [v, u];
    res += this._bitRange(this.pos[u] + 1, this.pos[v] + 1);
    return res;
  }
}
