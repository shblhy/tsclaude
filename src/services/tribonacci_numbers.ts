export class TribonacciNumbers {
  private cache: Map<number, number> = new Map([[0, 0], [1, 0], [2, 1]]);

  tribonacci(n: number): number {
    if (this.cache.has(n)) return this.cache.get(n)!;
    const result = this.tribonacci(n - 1) + this.tribonacci(n - 2) + this.tribonacci(n - 3);
    this.cache.set(n, result);
    return result;
  }

  tribonacciIterative(n: number): number {
    if (n === 0 || n === 1) return 0;
    if (n === 2) return 1;
    let a = 0, b = 0, c = 1;
    for (let i = 3; i <= n; i++) {
      [a, b, c] = [b, c, a + b + c];
    }
    return c;
  }

  sequence(n: number): number[] {
    return Array.from({ length: n + 1 }, (_, i) => this.tribonacci(i));
  }
}
