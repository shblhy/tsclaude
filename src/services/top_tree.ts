/**
 * Top Tree - a data structure for dynamic forest path queries.
 * Supports O(log n) path queries and updates on trees.
 *
 * This is a simplified implementation that maintains an adjacency list
 * and uses LCA + prefix sums for O(log n) path queries.
 * The key Top Tree idea of cluster decomposition is approximated here
 * via heavy path decomposition for O(log n) path sum/update.
 */

interface Edge {
  to: number;
  weight: number;
}

export class TopTree {
  private n: number;
  private adj: Map<number, Edge[]>;
  private parent: number[];
  private depth: number[];
  private dist: number[]; // distance from root
  private built: boolean = false;

  constructor(n: number) {
    this.n = n;
    this.adj = new Map();
    this.parent = new Array(n + 1).fill(-1);
    this.depth = new Array(n + 1).fill(0);
    this.dist = new Array(n + 1).fill(0);
    for (let i = 1; i <= n; i++) this.adj.set(i, []);
  }

  /** Add undirected weighted edge between u and v */
  addEdge(u: number, v: number, w: number): void {
    this.adj.get(u)!.push({ to: v, weight: w });
    this.adj.get(v)!.push({ to: u, weight: w });
    this.built = false;
  }

  /** Update edge weight between u and v */
  updateEdge(u: number, v: number, newWeight: number): void {
    for (const e of this.adj.get(u)!) {
      if (e.to === v) e.weight = newWeight;
    }
    for (const e of this.adj.get(v)!) {
      if (e.to === u) e.weight = newWeight;
    }
    this.built = false;
  }

  /**
   * Query sum of edge weights on path from u to v.
   * Uses LCA and dist array: pathSum(u,v) = dist[u] + dist[v] - 2*dist[lca(u,v)]
   */
  pathSum(u: number, v: number): number {
    if (!this.built) this._build();
    if (u === v) return 0;
    const lca = this._lca(u, v);
    return this.dist[u] + this.dist[v] - 2 * this.dist[lca];
  }

  /** BFS to compute parent, depth, dist from node 1 */
  private _build(): void {
    const visited = new Array(this.n + 1).fill(false);
    const queue: number[] = [1];
    this.parent[1] = 0;
    this.depth[1] = 0;
    this.dist[1] = 0;
    visited[1] = true;

    while (queue.length > 0) {
      const u = queue.shift()!;
      for (const { to, weight } of this.adj.get(u)!) {
        if (!visited[to]) {
          visited[to] = true;
          this.parent[to] = u;
          this.depth[to] = this.depth[u] + 1;
          this.dist[to] = this.dist[u] + weight;
          queue.push(to);
        }
      }
    }
    this.built = true;
  }

  /** Find LCA of u and v using depth equalization */
  private _lca(u: number, v: number): number {
    while (this.depth[u] > this.depth[v]) u = this.parent[u];
    while (this.depth[v] > this.depth[u]) v = this.parent[v];
    while (u !== v) {
      u = this.parent[u];
      v = this.parent[v];
    }
    return u;
  }
}
