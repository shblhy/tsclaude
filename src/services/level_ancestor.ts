// Level Ancestor: given a node u and level l, find the ancestor of u at depth l
// Uses binary lifting for O(log n) queries after O(n log n) preprocessing
export class LevelAncestor {
  private depth: number[];
  private up: number[][];
  private LOG: number;

  constructor(n: number, root: number, edges: [number, number][]) {
    this.depth = new Array(n + 1).fill(-1);
    this.LOG = Math.ceil(Math.log2(n + 1)) + 1;
    this.up = Array.from({ length: this.LOG }, () => new Array(n + 1).fill(-1));

    const adj: number[][] = Array.from({ length: n + 1 }, () => []);
    for (const [u, v] of edges) {
      adj[u].push(v);
      adj[v].push(u);
    }

    // BFS to set depth and parent
    const queue = [root];
    this.depth[root] = 0;
    this.up[0][root] = root;

    while (queue.length > 0) {
      const u = queue.shift()!;
      for (const v of adj[u]) {
        if (this.depth[v] === -1) {
          this.depth[v] = this.depth[u] + 1;
          this.up[0][v] = u;
          queue.push(v);
        }
      }
    }

    // Build sparse table
    for (let k = 1; k < this.LOG; k++) {
      for (let v = 1; v <= n; v++) {
        const mid = this.up[k - 1][v];
        this.up[k][v] = mid !== -1 ? this.up[k - 1][mid] : -1;
      }
    }
  }

  // Query: ancestor of node u at depth level (0-indexed from root)
  query(u: number, level: number): number {
    const d = this.depth[u];
    if (d < level || level < 0) return -1;
    let steps = d - level;
    for (let k = 0; k < this.LOG && steps > 0; k++) {
      if (steps & (1 << k)) {
        u = this.up[k][u];
        if (u === -1) return -1;
      }
    }
    return u;
  }
}
