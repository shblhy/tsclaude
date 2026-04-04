/**
 * BipartiteMatching: Maximum bipartite matching using augmenting paths (Hopcroft-Karp style DFS).
 * Left nodes: 0..leftSize-1, Right nodes: 0..rightSize-1.
 * O(V * E) with DFS augmentation.
 */
export class BipartiteMatching {
  private leftSize: number;
  private rightSize: number;
  private adj: number[][];
  private matchL: number[];
  private matchR: number[];

  constructor(leftSize: number, rightSize: number) {
    this.leftSize = leftSize;
    this.rightSize = rightSize;
    this.adj = Array.from({ length: leftSize }, () => []);
    this.matchL = new Array(leftSize).fill(-1);
    this.matchR = new Array(rightSize).fill(-1);
  }

  /** Add an edge from left node u to right node v. */
  addEdge(u: number, v: number): void {
    this.adj[u].push(v);
  }

  /** Run maximum bipartite matching. Returns the matching size. */
  maxMatching(): number {
    this.matchL = new Array(this.leftSize).fill(-1);
    this.matchR = new Array(this.rightSize).fill(-1);
    let result = 0;
    for (let u = 0; u < this.leftSize; u++) {
      const visited = new Set<number>();
      if (this._dfs(u, visited)) result++;
    }
    return result;
  }

  private _dfs(u: number, visited: Set<number>): boolean {
    for (const v of this.adj[u]) {
      if (visited.has(v)) continue;
      visited.add(v);
      if (this.matchR[v] === -1 || this._dfs(this.matchR[v], visited)) {
        this.matchL[u] = v;
        this.matchR[v] = u;
        return true;
      }
    }
    return false;
  }

  /** Return matched (left, right) pairs after maxMatching(). */
  getMatching(): [number, number][] {
    const pairs: [number, number][] = [];
    for (let u = 0; u < this.leftSize; u++) {
      if (this.matchL[u] !== -1) pairs.push([u, this.matchL[u]]);
    }
    return pairs;
  }
}
