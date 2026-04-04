// Weighted Union-Find: track multiplicative weights for ratio queries

export class WeightedUnionFind {
  private parent: Int32Array;
  private weight: Float64Array; // weight[i] = w[i] / w[find(i)]

  constructor(n: number) {
    this.parent = new Int32Array(n).map((_, i) => i);
    this.weight = new Float64Array(n).fill(1.0);
  }

  find(x: number): [number, number] { // [root, accumulated weight]
    if (this.parent[x] === x) return [x, 1.0];
    const [root, pw] = this.find(this.parent[x]);
    this.weight[x] *= pw;
    this.parent[x] = root;
    return [root, this.weight[x]];
  }

  /** union: declares weight[x] / weight[y] = ratio */
  union(x: number, y: number, ratio: number): void {
    const [rx, wx] = this.find(x);
    const [ry, wy] = this.find(y);
    if (rx === ry) return;
    // wx = w[x]/w[rx], wy = w[y]/w[ry], ratio = w[x]/w[y]
    // => w[rx]/w[ry] = wy * ratio / wx
    this.parent[rx] = ry;
    this.weight[rx] = wy * ratio / wx;
  }

  /** query: returns weight[x] / weight[y], or null if disconnected */
  query(x: number, y: number): number | null {
    const [rx, wx] = this.find(x);
    const [ry, wy] = this.find(y);
    if (rx !== ry) return null;
    return wx / wy;
  }
}
