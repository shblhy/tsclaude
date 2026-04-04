/**
 * HeavyLightDecomposition 重链剖分
 * - 将树分解为重链，路径查询转化为区间查询
 * - O(n)预处理，O(log^2 n)路径查询
 */

export class HeavyLightDecomposition {
  private parent: number[];
  private depth: number[];
  private heavy: number[];
  private head: number[];
  private pos: number[];
  private sz: number[];
  private n: number;
  private timer = 0;

  constructor(private adj: number[][], root = 0) {
    this.n = adj.length;
    this.parent = new Array(this.n).fill(-1);
    this.depth = new Array(this.n).fill(0);
    this.heavy = new Array(this.n).fill(-1);
    this.head = new Array(this.n).fill(0);
    this.pos = new Array(this.n).fill(0);
    this.sz = new Array(this.n).fill(0);
    this.dfs(root, -1, 0);
    this.decompose(root, root);
  }

  private dfs(v: number, p: number, d: number): number {
    this.parent[v] = p;
    this.depth[v] = d;
    this.sz[v] = 1;
    let maxSz = 0;
    for (const u of this.adj[v]) {
      if (u === p) continue;
      this.sz[v] += this.dfs(u, v, d + 1);
      if (this.sz[u] > maxSz) { maxSz = this.sz[u]; this.heavy[v] = u; }
    }
    return this.sz[v];
  }

  private decompose(v: number, h: number): void {
    this.head[v] = h;
    this.pos[v] = this.timer++;
    if (this.heavy[v] !== -1) this.decompose(this.heavy[v], h);
    for (const u of this.adj[v]) {
      if (u !== this.parent[v] && u !== this.heavy[v]) {
        this.decompose(u, u);
      }
    }
  }

  // Returns list of [l,r] position ranges on the path from u to v
  pathRanges(u: number, v: number): Array<[number, number]> {
    const ranges: Array<[number, number]> = [];
    while (this.head[u] !== this.head[v]) {
      if (this.depth[this.head[u]] < this.depth[this.head[v]]) [u, v] = [v, u];
      ranges.push([this.pos[this.head[u]], this.pos[u]]);
      u = this.parent[this.head[u]];
    }
    if (this.depth[u] > this.depth[v]) [u, v] = [v, u];
    ranges.push([this.pos[u], this.pos[v]]);
    return ranges;
  }

  getPos(v: number): number { return this.pos[v]; }
  getDepth(v: number): number { return this.depth[v]; }
}
