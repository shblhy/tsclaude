/**
 * ExpiringMap - 带过期时间的 Map
 *
 * 键值对在指定 TTL 后自动失效，支持惰性过期检查。
 */

interface Entry<V> {
  value: V;
  expiresAt: number;
}

export class ExpiringMap<K, V> {
  private store = new Map<K, Entry<V>>();

  constructor(private readonly ttlMs: number) {}

  set(key: K, value: V): void {
    this.store.set(key, { value, expiresAt: Date.now() + this.ttlMs });
  }

  get(key: K): V | undefined {
    const entry = this.store.get(key);
    if (!entry) return undefined;
    if (Date.now() >= entry.expiresAt) {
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

  size(): number {
    const now = Date.now();
    let count = 0;
    for (const [key, entry] of this.store) {
      if (now < entry.expiresAt) count++;
      else this.store.delete(key);
    }
    return count;
  }
}
