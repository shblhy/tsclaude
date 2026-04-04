/**
 * FIFOCache 先进先出缓存
 * - 最先插入的条目最先被淘汰
 * - O(1)插入和查询
 */

export class FIFOCache<K, V> {
  private store = new Map<K, V>();
  private queue: K[] = [];

  constructor(private capacity: number) {}

  get(key: K): V | undefined {
    return this.store.get(key);
  }

  set(key: K, value: V): void {
    if (this.store.has(key)) {
      this.store.set(key, value);
      return;
    }
    if (this.store.size >= this.capacity) {
      const oldest = this.queue.shift()!;
      this.store.delete(oldest);
    }
    this.store.set(key, value);
    this.queue.push(key);
  }

  has(key: K): boolean { return this.store.has(key); }
  get size(): number { return this.store.size; }

  delete(key: K): boolean {
    if (!this.store.has(key)) return false;
    this.store.delete(key);
    const idx = this.queue.indexOf(key);
    if (idx !== -1) this.queue.splice(idx, 1);
    return true;
  }
}
