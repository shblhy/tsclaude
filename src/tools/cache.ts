/**
 * 第4层：工具层 - 缓存工具
 *
 * 对应 Claude Code 的 src/tools/cache.ts
 *
 * 功能：
 * - 支持 TTL（过期时间）
 * - 支持 maxSize（最大容量，FIFO 淘汰）
 * - 提供 getOrSet 懒加载模式
 */

interface CacheOptions {
  ttl?: number;
  maxSize?: number;
}

interface CacheEntry<V> {
  value: V;
  expiry?: number;
}

export class Cache<K, V> {
  private store = new Map<K, CacheEntry<V>>();
  private ttl?: number;
  private maxSize?: number;

  constructor(options: CacheOptions = {}) {
    this.ttl = options.ttl;
    this.maxSize = options.maxSize;
  }

  set(key: K, value: V): void {
    if (this.maxSize && this.store.size >= this.maxSize && !this.store.has(key)) {
      const firstKey = this.store.keys().next().value;
      this.store.delete(firstKey);
    }

    const entry: CacheEntry<V> = {
      value,
      expiry: this.ttl ? Date.now() + this.ttl : undefined,
    };

    this.store.set(key, entry);
  }

  get(key: K): V | undefined {
    const entry = this.store.get(key);
    if (!entry) return undefined;

    if (entry.expiry && Date.now() > entry.expiry) {
      this.store.delete(key);
      return undefined;
    }

    return entry.value;
  }

  has(key: K): boolean {
    return this.get(key) !== undefined;
  }

  delete(key: K): void {
    this.store.delete(key);
  }

  clear(): void {
    this.store.clear();
  }

  size(): number {
    return this.store.size;
  }

  getOrSet(key: K, factory: () => V): V {
    const existing = this.get(key);
    if (existing !== undefined) return existing;

    const value = factory();
    this.set(key, value);
    return value;
  }
}
