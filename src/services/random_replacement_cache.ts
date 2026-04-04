/**
 * RandomReplacementCache 随机替换缓存
 * - 随机选择淘汰条目
 * - O(1)插入，O(1)平均查询
 */

export class RandomReplacementCache<K, V> {
  private store = new Map<K, V>();
  private keys: K[] = [];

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
      // Randomly evict
      const idx = Math.floor(Math.random() * this.keys.length);
      const victim = this.keys[idx];
      this.store.delete(victim);
      this.keys.splice(idx, 1);
    }
    this.store.set(key, value);
    this.keys.push(key);
  }

  has(key: K): boolean { return this.store.has(key); }
  get size(): number { return this.store.size; }
}
