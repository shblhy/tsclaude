/**
 * LRUCacheK LRU-K缓存
 * - 跟踪每个条目的最近K次访问历史
 * - 基于第K次最近访问时间进行淘汰
 */

export class LRUCacheK<K, V> {
  private data = new Map<K, V>();
  private history = new Map<K, number[]>();

  constructor(private capacity: number, private k: number = 2) {}

  get(key: K): V | undefined {
    const val = this.data.get(key);
    if (val !== undefined) {
      this.recordAccess(key);
    }
    return val;
  }

  private recordAccess(key: K): void {
    const hist = this.history.get(key) ?? [];
    hist.push(Date.now());
    if (hist.length > this.k) hist.shift();
    this.history.set(key, hist);
  }

  set(key: K, value: V): void {
    if (this.data.has(key)) {
      this.data.set(key, value);
      this.recordAccess(key);
      return;
    }
    if (this.data.size >= this.capacity) {
      this.evict();
    }
    this.data.set(key, value);
    this.recordAccess(key);
  }

  private evict(): void {
    let victim: K | undefined;
    let minTime = Infinity;
    for (const [key, hist] of this.history) {
      const kthTime = hist.length < this.k ? 0 : hist[0];
      if (kthTime < minTime) {
        minTime = kthTime;
        victim = key;
      }
    }
    if (victim !== undefined) {
      this.data.delete(victim);
      this.history.delete(victim);
    }
  }

  get size(): number { return this.data.size; }

  has(key: K): boolean { return this.data.has(key); }
}
