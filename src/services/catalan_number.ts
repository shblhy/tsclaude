/**
 * CatalanNumber - 卡特兰数
 * - C(n) = C(2n,n) / (n+1)
 * - 使用 BigInt 支持大数
 * - 应用：括号序列、BST计数、三角剖分等
 */

export class CatalanNumber {
  private static cache: Map<number, bigint> = new Map();

  static get(n: number): bigint {
    if (n <= 1) return 1n;
    const cached = CatalanNumber.cache.get(n);
    if (cached !== undefined) return cached;

    // C(n) = sum(C(i) * C(n-1-i)) for i=0..n-1
    let result = 0n;
    for (let i = 0; i < n; i++) {
      result += CatalanNumber.get(i) * CatalanNumber.get(n - 1 - i);
    }
    CatalanNumber.cache.set(n, result);
    return result;
  }

  static range(n: number): bigint[] {
    const result: bigint[] = [];
    for (let i = 0; i <= n; i++) {
      result.push(CatalanNumber.get(i));
    }
    return result;
  }
}
