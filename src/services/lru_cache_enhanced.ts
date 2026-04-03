/**
 * LruCacheEnhanced
 *
 * 对应 Claude Code 上下文缓存能力的增强型 LRU 缓存。
 * 在标准 LRU 淘汰策略基础上支持 TTL 过期和 getOrSet 工厂方法。
 */

export interface LruCacheOptions {
  ttlMs?: number;
}

interface CacheEntry<V> {
  value: V;
  expiresAt?: number;
}

export class LruCacheEnhanced<K, V> {
  private readonly cache = new Map<K, CacheEntry<V>>();
  private readonly capacity: number;
  private readonly ttlMs?: number;

  constructor(capacity: number, options: LruCacheOptions = {}) {
    this.capacity = capacity;
    this.ttlMs = options.ttlMs;
  }

  get(key: K): V | undefined {
    const entry = this.cache.get(key);
    if (!entry) return undefined;
    if (entry.expiresAt !== undefined && Date.now() > entry.expiresAt) {
      this.cache.delete(key);
      return undefined;
    }
    // 刷新访问顺序
    this.cache.delete(key);
    this.cache.set(key, entry);
    return entry.value;
  }

  set(key: K, value: V): void {
    if (this.cache.has(key)) {
      this.cache.delete(key);
    } else if (this.cache.size >= this.capacity) {
      // 删除最久未使用的（Map 迭代顺序为插入顺序）
      const firstKey = this.cache.keys().next().value;
      if (firstKey !== undefined) this.cache.delete(firstKey);
    }
    const entry: CacheEntry<V> = { value };
    if (this.ttlMs !== undefined) {
      entry.expiresAt = Date.now() + this.ttlMs;
    }
    this.cache.set(key, entry);
  }

  has(key: K): boolean {
    const entry = this.cache.get(key);
    if (!entry) return false;
    if (entry.expiresAt !== undefined && Date.now() > entry.expiresAt) {
      this.cache.delete(key);
      return false;
    }
    return true;
  }

  delete(key: K): void {
    this.cache.delete(key);
  }

  clear(): void {
    this.cache.clear();
  }

  get size(): number {
    return this.cache.size;
  }

  keys(): K[] {
    return Array.from(this.cache.keys());
  }

  getOrSet(key: K, factory: () => V): V {
    const existing = this.get(key);
    if (existing !== undefined) return existing;
    const value = factory();
    this.set(key, value);
    return value;
  }
}
