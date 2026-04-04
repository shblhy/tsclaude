// Derangements: permutations where no element appears in its original position
export class Derangements {
  private cache: Map<number, number> = new Map();

  count(n: number): number {
    if (n === 0) return 1;
    if (n === 1) return 0;
    if (this.cache.has(n)) return this.cache.get(n)!;
    // D(n) = (n-1) * (D(n-1) + D(n-2))
    const result = (n - 1) * (this.count(n - 1) + this.count(n - 2));
    this.cache.set(n, result);
    return result;
  }

  probability(n: number): number {
    let nFact = 1;
    for (let i = 1; i <= n; i++) nFact *= i;
    return this.count(n) / nFact;
  }

  sequence(n: number): number[] {
    return Array.from({ length: n + 1 }, (_, i) => this.count(i));
  }
}
