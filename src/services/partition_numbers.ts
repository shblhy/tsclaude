// Integer partition numbers p(n) - number of ways to partition n into positive integers
// Uses Euler's pentagonal number theorem
export class PartitionNumbers {
  private cache: Map<number, number> = new Map();

  p(n: number): number {
    if (n < 0) return 0;
    if (n === 0) return 1;
    if (this.cache.has(n)) return this.cache.get(n)!;

    // Euler's recurrence via pentagonal numbers:
    // p(n) = sum_{k!=0} (-1)^{k+1} * p(n - k*(3k-1)/2)
    let result = 0;
    let k = 1;
    while (true) {
      const pent1 = k * (3 * k - 1) / 2;
      const pent2 = k * (3 * k + 1) / 2;
      if (pent1 > n) break;
      const sign = k % 2 === 1 ? 1 : -1;
      result += sign * this.p(n - pent1);
      if (pent2 <= n) result += sign * this.p(n - pent2);
      k++;
    }
    this.cache.set(n, result);
    return result;
  }

  sequence(n: number): number[] {
    return Array.from({ length: n + 1 }, (_, i) => this.p(i));
  }
}
