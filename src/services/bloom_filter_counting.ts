/**
 * CountingBloomFilter 计数布隆过滤器
 * - 支持删除操作（使用计数器替代位）
 * - O(k) 插入、查询、删除
 */

export class CountingBloomFilter {
  private counters: number[];
  private _count = 0;

  constructor(private size: number, private hashCount: number) {
    this.counters = new Array(size).fill(0);
  }

  private hashes(item: string): number[] {
    const result: number[] = [];
    for (let i = 0; i < this.hashCount; i++) {
      let hash = 0;
      const seed = i * 2654435761;
      for (let j = 0; j < item.length; j++) {
        hash = (hash * 31 + item.charCodeAt(j) + seed) >>> 0;
      }
      result.push(hash % this.size);
    }
    return result;
  }

  add(item: string): void {
    for (const h of this.hashes(item)) {
      this.counters[h]++;
    }
    this._count++;
  }

  has(item: string): boolean {
    return this.hashes(item).every(h => this.counters[h] > 0);
  }

  remove(item: string): boolean {
    if (!this.has(item)) return false;
    for (const h of this.hashes(item)) {
      this.counters[h]--;
    }
    this._count--;
    return true;
  }

  get count(): number {
    return this._count;
  }
}
