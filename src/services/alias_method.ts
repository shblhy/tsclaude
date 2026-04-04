/**
 * Vose's Alias Method for O(1) weighted random sampling after O(n) preprocessing.
 * Supports arbitrary non-negative weights (automatically normalized).
 */
export class AliasMethod {
  private readonly prob: Float64Array;
  private readonly alias: Int32Array;
  private readonly n: number;

  constructor(weights: number[]) {
    if (weights.length === 0) throw new Error("Empty weights array");
    if (weights.some(w => w < 0)) throw new Error("Negative weights not allowed");

    this.n = weights.length;
    this.prob = new Float64Array(this.n);
    this.alias = new Int32Array(this.n);

    const sum = weights.reduce((a, b) => a + b, 0);
    const scaled = weights.map(w => (w / sum) * this.n);

    const small: number[] = [];
    const large: number[] = [];
    for (let i = 0; i < this.n; i++) {
      if (scaled[i] < 1.0) small.push(i);
      else large.push(i);
    }

    while (small.length > 0 && large.length > 0) {
      const l = small.pop()!;
      const g = large.pop()!;
      this.prob[l] = scaled[l];
      this.alias[l] = g;
      scaled[g] = scaled[g] + scaled[l] - 1.0;
      if (scaled[g] < 1.0) small.push(g);
      else large.push(g);
    }
    while (large.length > 0) this.prob[large.pop()!] = 1.0;
    while (small.length > 0) this.prob[small.pop()!] = 1.0;
  }

  /** O(1) weighted random sample, returns index */
  sample(): number {
    const i = Math.floor(Math.random() * this.n);
    return Math.random() < this.prob[i] ? i : this.alias[i];
  }

  /** Sample k indices */
  sampleMany(k: number): number[] {
    const result: number[] = new Array(k);
    for (let i = 0; i < k; i++) result[i] = this.sample();
    return result;
  }
}
