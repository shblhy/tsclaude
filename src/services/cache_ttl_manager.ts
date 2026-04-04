/**
 * CacheTTLManager TTL缓存管理器
 * - 每个条目有独立过期时间
 * - 惰性清除过期条目
 */

interface Entry<V> {
  value: V;
  expiresAt: number;
}

export class CacheTTLManager<K, V> {
  private store = new Map<K, Entry<V>>();

  set(key: K, value: V, ttlMs: number): void {
    this.store.set(key, { value, expiresAt: Date.now() + ttlMs });
  }

  get(key: K): V | undefined {
    const entry = this.store.get(key);
    if (!entry) return undefined;
    if (Date.now() > entry.expiresAt) {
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

  purgeExpired(): number {
    const now = Date.now();
    let count = 0;
    for (const [k, e] of this.store) {
      if (now > e.expiresAt) {
        this.store.delete(k);
        count++;
      }
    }
    return count;
  }

  get size(): number {
    this.purgeExpired();
    return this.store.size;
  }
}
