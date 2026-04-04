// Stirling numbers of the second kind S(n, k)
// Number of ways to partition a set of n elements into k non-empty subsets
export class StirlingSecondKind {
  private cache: Map<string, number> = new Map();

  compute(n: number, k: number): number {
    if (n === 0 && k === 0) return 1;
    if (n === 0 || k === 0) return 0;
    if (k > n) return 0;
    if (k === n) return 1;
    const key = `${n},${k}`;
    if (this.cache.has(key)) return this.cache.get(key)!;
    const result = k * this.compute(n - 1, k) + this.compute(n - 1, k - 1);
    this.cache.set(key, result);
    return result;
  }

  row(n: number): number[] {
    return Array.from({ length: n + 1 }, (_, k) => this.compute(n, k));
  }
}
