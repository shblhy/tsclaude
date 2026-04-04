/**
 * MRUCache 最近使用缓存 (Most Recently Used)
 * - 淘汰最近访问的条目（与LRU相反）
 * - 适用于访问后不再访问的场景
 */

export class MRUCache<K, V> {
  private data = new Map<K, V>();
  private order: K[] = [];

  constructor(private capacity: number) {}

  get(key: K): V | undefined {
    const val = this.data.get(key);
    if (val !== undefined) {
      this.touch(key);
    }
    return val;
  }

  private touch(key: K): void {
    const idx = this.order.indexOf(key);
    if (idx !== -1) this.order.splice(idx, 1);
    this.order.push(key);
  }

  set(key: K, value: V): void {
    if (this.data.has(key)) {
      this.data.set(key, value);
      this.touch(key);
      return;
    }
    if (this.data.size >= this.capacity) {
      const victim = this.order.pop()!;
      this.data.delete(victim);
    }
    this.data.set(key, value);
    this.order.push(key);
  }

  has(key: K): boolean { return this.data.has(key); }
  get size(): number { return this.data.size; }
}
