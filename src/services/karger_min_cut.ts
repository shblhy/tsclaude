/** Karger's randomized minimum cut algorithm with repeated trials */

class DSU {
  parent: number[];
  rank: number[];
  constructor(n: number) {
    this.parent = Array.from({ length: n }, (_, i) => i);
    this.rank = new Array(n).fill(0);
  }
  find(x: number): number {
    while (this.parent[x] !== x) {
      this.parent[x] = this.parent[this.parent[x]];
      x = this.parent[x];
    }
    return x;
  }
  union(x: number, y: number): boolean {
    const rx = this.find(x), ry = this.find(y);
    if (rx === ry) return false;
    if (this.rank[rx] < this.rank[ry]) this.parent[rx] = ry;
    else if (this.rank[rx] > this.rank[ry]) this.parent[ry] = rx;
    else { this.parent[ry] = rx; this.rank[rx]++; }
    return true;
  }
}

/** Single Karger contraction pass - returns cut size */
function kargerOnce(n: number, edges: number[][]): number {
  const dsu = new DSU(n);
  let components = n;
  // Shuffle edges
  const shuffled = edges.slice();
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  for (const [u, v] of shuffled) {
    if (components <= 2) break;
    if (dsu.find(u) !== dsu.find(v)) {
      dsu.union(u, v);
      components--;
    }
  }
  // Count crossing edges
  return edges.filter(([u, v]) => dsu.find(u) !== dsu.find(v)).length;
}

/**
 * Karger's min-cut: run contraction `trials` times and return the minimum.
 * For high probability, use trials = n^2 * log(n).
 */
export function kargerMinCut(n: number, edges: number[][], trials = 100): number {
  let best = Infinity;
  for (let t = 0; t < trials; t++) {
    const cut = kargerOnce(n, edges);
    if (cut < best) best = cut;
  }
  return best;
}
