/**
 * 第1层：基础设施层 - Cache
 *
 * 核心职责：
 * - 带 TTL 的缓存
 * - 自动过期清理
 */

export interface CacheOptions {
  ttlMs?: number;
}

export interface SetOptions {
  ttlMs?: number;
}

interface CacheEntry<V> {
  value: V;
  expiresAt?: number;
}

export class Cache<K, V> {
  private store = new Map<K, CacheEntry<V>>();
  private defaultTtlMs?: number;

  constructor(options: CacheOptions = {}) {
    this.defaultTtlMs = options.ttlMs;
  }

  set(key: K, value: V, options: SetOptions = {}): void {
    const ttlMs = options.ttlMs ?? this.defaultTtlMs;
    const entry: CacheEntry<V> = {
      value,
      expiresAt: ttlMs !== undefined ? Date.now() + ttlMs : undefined,
    };
    this.store.set(key, entry);
  }

  get(key: K): V | undefined {
    const entry = this.store.get(key);
    if (!entry) return undefined;

    if (entry.expiresAt !== undefined && Date.now() > entry.expiresAt) {
      this.store.delete(key);
      return undefined;
    }

    return entry.value;
  }

  has(key: K): boolean {
    return this.get(key) !== undefined;
  }

  delete(key: K): boolean {
    return this.store.delete(key);
  }

  clear(): void {
    this.store.clear();
  }

  size(): number {
    return this.store.size;
  }
}
