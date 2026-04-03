/**
 * 第1层：基础设施层 - LFU 缓存
 *
 * LFU（最不经常使用）缓存：
 * - 淘汰访问频率最低的项
 * - 频率相同时使用 LRU 策略
 * - O(1) get/set/delete
 */

interface CacheEntry<V> {
  value: V;
  freq: number;
  timestamp: number;
}

export class LFUCache<V> {
  private cache = new Map<string, CacheEntry<V>>();
  private freqMap = new Map<number, Set<string>>();
  private minFreq = 0;
  public readonly capacity: number;
  private _hits = 0;
  private _misses = 0;

  constructor(capacity: number) {
    this.capacity = capacity;
  }

  get size(): number {
    return this.cache.size;
  }

  get(key: string): V | undefined {
    const entry = this.cache.get(key);
    if (!entry) {
      this._misses++;
      return undefined;
    }

    this.updateFreq(key, entry);
    this._hits++;
    return entry.value;
  }

  set(key: string, value: V): void {
    if (this.capacity <= 0) return;

    const existing = this.cache.get(key);
    if (existing) {
      existing.value = value;
      this.updateFreq(key, existing);
      return;
    }

    if (this.cache.size >= this.capacity) {
      this.evict();
    }

    const entry: CacheEntry<V> = {
      value,
      freq: 1,
      timestamp: Date.now(),
    };

    this.cache.set(key, entry);
    if (!this.freqMap.has(1)) {
      this.freqMap.set(1, new Set());
    }
    this.freqMap.get(1)!.add(key);
    this.minFreq = 1;
  }

  has(key: string): boolean {
    return this.cache.has(key);
  }

  delete(key: string): boolean {
    const entry = this.cache.get(key);
    if (!entry) return false;

    const freqSet = this.freqMap.get(entry.freq);
    if (freqSet) {
      freqSet.delete(key);
      if (freqSet.size === 0) {
        this.freqMap.delete(entry.freq);
      }
    }

    return this.cache.delete(key);
  }

  clear(): void {
    this.cache.clear();
    this.freqMap.clear();
    this.minFreq = 0;
    this._hits = 0;
    this._misses = 0;
  }

  stats(): { size: number; hits: number; misses: number; hitRate: number } {
    const total = this._hits + this._misses;
    return {
      size: this.cache.size,
      hits: this._hits,
      misses: this._misses,
      hitRate: total > 0 ? this._hits / total : 0,
    };
  }

  private updateFreq(key: string, entry: CacheEntry<V>): void {
    const oldFreq = entry.freq;
    const freqSet = this.freqMap.get(oldFreq);

    if (freqSet) {
      freqSet.delete(key);
      if (freqSet.size === 0) {
        this.freqMap.delete(oldFreq);
        if (this.minFreq === oldFreq) {
          this.minFreq++;
        }
      }
    }

    entry.freq++;
    entry.timestamp = Date.now();

    if (!this.freqMap.has(entry.freq)) {
      this.freqMap.set(entry.freq, new Set());
    }
    this.freqMap.get(entry.freq)!.add(key);
  }

  private evict(): void {
    const freqSet = this.freqMap.get(this.minFreq);
    if (!freqSet || freqSet.size === 0) return;

    let oldestKey: string | undefined;
    let oldestTime = Infinity;

    for (const key of freqSet) {
      const entry = this.cache.get(key);
      if (entry && entry.timestamp < oldestTime) {
        oldestTime = entry.timestamp;
        oldestKey = key;
      }
    }

    if (oldestKey) {
      freqSet.delete(oldestKey);
      if (freqSet.size === 0) {
        this.freqMap.delete(this.minFreq);
      }
      this.cache.delete(oldestKey);
    }
  }
}
