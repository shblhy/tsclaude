export class CatalanNumbers {
  private cache: Map<number, number> = new Map();

  catalan(n: number): number {
    if (n <= 1) return 1;
    if (this.cache.has(n)) return this.cache.get(n)!;
    let result = 0;
    for (let i = 0; i < n; i++) {
      result += this.catalan(i) * this.catalan(n - 1 - i);
    }
    this.cache.set(n, result);
    return result;
  }

  sequence(n: number): number[] {
    return Array.from({ length: n + 1 }, (_, i) => this.catalan(i));
  }
}
