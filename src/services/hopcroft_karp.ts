/**
 * Hopcroft-Karp Algorithm - finds maximum bipartite matching in O(E * sqrt(V)).
 * More efficient than simple augmenting path for large graphs.
 */

const INF = Infinity;

export class HopcroftKarp {
  private leftN: number;
  private rightN: number;
  private adj: number[][];
  private matchL: number[];  // matchL[u] = right node matched to left u (-1 if unmatched)
  private matchR: number[];  // matchR[v] = left node matched to right v (-1 if unmatched)
  private dist: number[];

  constructor(leftN: number, rightN: number) {
    this.leftN = leftN;
    this.rightN = rightN;
    this.adj = Array.from({ length: leftN }, () => []);
    this.matchL = new Array(leftN).fill(-1);
    this.matchR = new Array(rightN).fill(-1);
    this.dist = new Array(leftN).fill(0);
  }

  addEdge(u: number, v: number): void {
    this.adj[u].push(v);
  }

  private bfs(): boolean {
    const queue: number[] = [];
    for (let u = 0; u < this.leftN; u++) {
      if (this.matchL[u] === -1) {
        this.dist[u] = 0;
        queue.push(u);
      } else {
        this.dist[u] = INF;
      }
    }
    let found = false;
    let qi = 0;
    while (qi < queue.length) {
      const u = queue[qi++];
      for (const v of this.adj[u]) {
        const w = this.matchR[v];
        if (w === -1) {
          found = true;
        } else if (this.dist[w] === INF) {
          this.dist[w] = this.dist[u] + 1;
          queue.push(w);
        }
      }
    }
    return found;
  }

  private dfs(u: number): boolean {
    for (const v of this.adj[u]) {
      const w = this.matchR[v];
      if (w === -1 || (this.dist[w] === this.dist[u] + 1 && this.dfs(w))) {
        this.matchL[u] = v;
        this.matchR[v] = u;
        return true;
      }
    }
    this.dist[u] = INF;
    return false;
  }

  maxMatching(): number {
    let matching = 0;
    while (this.bfs()) {
      for (let u = 0; u < this.leftN; u++) {
        if (this.matchL[u] === -1 && this.dfs(u)) {
          matching++;
        }
      }
    }
    return matching;
  }

  getMatching(): Map<number, number> {
    const result = new Map<number, number>();
    for (let u = 0; u < this.leftN; u++) {
      if (this.matchL[u] !== -1) result.set(u, this.matchL[u]);
    }
    return result;
  }
}
