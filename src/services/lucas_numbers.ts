export class LucasNumbers {
  private cache: Map<number, number> = new Map([[0, 2], [1, 1]]);

  lucas(n: number): number {
    if (this.cache.has(n)) return this.cache.get(n)!;
    const result = this.lucas(n - 1) + this.lucas(n - 2);
    this.cache.set(n, result);
    return result;
  }

  sequence(n: number): number[] {
    return Array.from({ length: n + 1 }, (_, i) => this.lucas(i));
  }
}
