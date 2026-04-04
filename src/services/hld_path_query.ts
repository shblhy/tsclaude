// Heavy-Light Decomposition for path sum queries on trees
class SegTree {
  private tree: number[];
  private n: number;
  constructor(n: number) {
    this.n = n;
    this.tree = new Array(4 * n).fill(0);
  }
  update(node: number, start: number, end: number, idx: number, val: number): void {
    if (start === end) { this.tree[node] = val; return; }
    const mid = (start + end) >> 1;
    if (idx <= mid) this.update(2*node, start, mid, idx, val);
    else this.update(2*node+1, mid+1, end, idx, val);
    this.tree[node] = this.tree[2*node] + this.tree[2*node+1];
  }
  query(node: number, start: number, end: number, l: number, r: number): number {
    if (r < start || end < l) return 0;
    if (l <= start && end <= r) return this.tree[node];
    const mid = (start + end) >> 1;
    return this.query(2*node, start, mid, l, r) + this.query(2*node+1, mid+1, end, l, r);
  }
  set(idx: number, val: number) { this.update(1, 0, this.n-1, idx, val); }
  sum(l: number, r: number): number { return this.query(1, 0, this.n-1, l, r); }
}

export class HLDTree {
  private n: number;
  private adj: number[][];
  private parent: number[];
  private depth: number[];
  private sz: number[];
  private heavy: number[];
  private head: number[];
  private pos: number[];
  private seg: SegTree;
  private vals: number[];

  constructor(n: number, edges: [number,number][], values: number[]) {
    this.n = n;
    this.adj = Array.from({length: n}, () => []);
    this.parent = new Array(n).fill(-1);
    this.depth = new Array(n).fill(0);
    this.sz = new Array(n).fill(1);
    this.heavy = new Array(n).fill(-1);
    this.head = new Array(n).fill(0);
    this.pos = new Array(n).fill(0);
    this.vals = values;
    this.seg = new SegTree(n);

    for (const [u, v] of edges) {
      this.adj[u].push(v);
      this.adj[v].push(u);
    }
    this.dfs(0, -1, 0);
    this.decompose(0, 0);
  }

  private dfs(v: number, p: number, d: number): void {
    this.parent[v] = p;
    this.depth[v] = d;
    this.sz[v] = 1;
    let maxSz = 0;
    for (const u of this.adj[v]) {
      if (u === p) continue;
      this.dfs(u, v, d + 1);
      this.sz[v] += this.sz[u];
      if (this.sz[u] > maxSz) {
        maxSz = this.sz[u];
        this.heavy[v] = u;
      }
    }
  }

  private decompose(v: number, h: number): number {
    this.head[v] = h;
    let curPos = this.n - 1 - this.n; // will set properly
    // assign positions in DFS order
    return this.assignPos(v, -1, h, 0);
  }

  private timer = 0;
  private assignPos(v: number, p: number, h: number, _d: number): number {
    this.head[v] = h;
    this.pos[v] = this.timer++;
    this.seg.set(this.pos[v], this.vals[v]);
    if (this.heavy[v] !== -1) {
      this.assignPos(this.heavy[v], v, h, 0);
    }
    for (const u of this.adj[v]) {
      if (u === p || u === this.heavy[v]) continue;
      this.assignPos(u, v, u, 0);
    }
    return 0;
  }

  update(v: number, val: number): void {
    this.vals[v] = val;
    this.seg.set(this.pos[v], val);
  }

  queryPath(u: number, v: number): number {
    let res = 0;
    while (this.head[u] !== this.head[v]) {
      if (this.depth[this.head[u]] < this.depth[this.head[v]]) {
        [u, v] = [v, u];
      }
      res += this.seg.sum(this.pos[this.head[u]], this.pos[u]);
      u = this.parent[this.head[u]];
    }
    if (this.depth[u] > this.depth[v]) [u, v] = [v, u];
    res += this.seg.sum(this.pos[u], this.pos[v]);
    return res;
  }
}
