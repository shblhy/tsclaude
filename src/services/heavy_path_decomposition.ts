/**
 * Heavy-Light Decomposition (HLD) - decomposes a tree into chains,
 * enabling O(log^2 n) path queries/updates using a segment tree.
 */

export class HeavyPathDecomposition {
  private n: number;
  private adj: number[][];
  private root: number;
  private parent: number[];
  private heavy: number[];   // heavy child
  private head: number[];    // top of chain
  public depth: number[];
  private sz: number[];
  public pos: number[];      // DFS position
  private posEnd: number;
  private segtree: number[];
  private vals: number[];

  constructor(n: number, root: number) {
    this.n = n;
    this.root = root;
    this.adj = Array.from({ length: n }, () => []);
    this.parent = new Array(n).fill(-1);
    this.heavy = new Array(n).fill(-1);
    this.head = new Array(n).fill(0);
    this.depth = new Array(n).fill(0);
    this.sz = new Array(n).fill(0);
    this.pos = new Array(n).fill(0);
    this.posEnd = 0;
    this.segtree = new Array(4 * n).fill(0);
    this.vals = new Array(n).fill(0);
  }

  addEdge(u: number, v: number): void {
    this.adj[u].push(v);
    this.adj[v].push(u);
  }

  build(values: number[]): void {
    this.vals = values;
    this.dfs1(this.root, -1, 0);
    this.posEnd = 0;
    this.dfs2(this.root, this.root);
    this.buildSeg(1, 0, this.n - 1);
  }

  private dfs1(v: number, p: number, d: number): void {
    this.parent[v] = p;
    this.depth[v] = d;
    this.sz[v] = 1;
    let maxSz = 0;
    for (const u of this.adj[v]) {
      if (u === p) continue;
      this.dfs1(u, v, d + 1);
      this.sz[v] += this.sz[u];
      if (this.sz[u] > maxSz) {
        maxSz = this.sz[u];
        this.heavy[v] = u;
      }
    }
  }

  private dfs2(v: number, h: number): void {
    this.head[v] = h;
    this.pos[v] = this.posEnd++;
    if (this.heavy[v] !== -1) {
      this.dfs2(this.heavy[v], h);
    }
    for (const u of this.adj[v]) {
      if (u === this.parent[v] || u === this.heavy[v]) continue;
      this.dfs2(u, u);
    }
  }

  private buildSeg(node: number, lo: number, hi: number): void {
    if (lo === hi) {
      // find node at position lo
      const v = this.pos.indexOf(lo);
      this.segtree[node] = this.vals[v];
      return;
    }
    const mid = (lo + hi) >> 1;
    this.buildSeg(2 * node, lo, mid);
    this.buildSeg(2 * node + 1, mid + 1, hi);
    this.segtree[node] = this.segtree[2 * node] + this.segtree[2 * node + 1];
  }

  private querySeg(node: number, lo: number, hi: number, l: number, r: number): number {
    if (r < lo || hi < l) return 0;
    if (l <= lo && hi <= r) return this.segtree[node];
    const mid = (lo + hi) >> 1;
    return (
      this.querySeg(2 * node, lo, mid, l, r) +
      this.querySeg(2 * node + 1, mid + 1, hi, l, r)
    );
  }

  lca(u: number, v: number): number {
    while (this.head[u] !== this.head[v]) {
      if (this.depth[this.head[u]] < this.depth[this.head[v]]) [u, v] = [v, u];
      u = this.parent[this.head[u]];
    }
    return this.depth[u] < this.depth[v] ? u : v;
  }

  queryPath(u: number, v: number): number {
    let result = 0;
    while (this.head[u] !== this.head[v]) {
      if (this.depth[this.head[u]] < this.depth[this.head[v]]) [u, v] = [v, u];
      result += this.querySeg(1, 0, this.n - 1, this.pos[this.head[u]], this.pos[u]);
      u = this.parent[this.head[u]];
    }
    if (this.depth[u] > this.depth[v]) [u, v] = [v, u];
    result += this.querySeg(1, 0, this.n - 1, this.pos[u], this.pos[v]);
    return result;
  }
}
