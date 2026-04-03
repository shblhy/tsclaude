/**
 * CacheInvalidator - 缓存失效管理器
 *
 * 支持：
 * - TTL（毫秒级过期时间）
 * - 标签（tag）批量失效
 * - 手动 invalidate / invalidateByTag / clear
 */

interface CacheEntry<V> {
  value: V;
  expiresAt: number | null; // null 表示永不过期
  tags: string[];
}

export class CacheInvalidator<V> {
  private store = new Map<string, CacheEntry<V>>();

  /**
   * 设置缓存项
   * @param key    缓存键
   * @param value  缓存值
   * @param ttlMs  过期时间（毫秒），不传表示永不过期
   * @param tags   关联标签，用于批量失效
   */
  set(key: string, value: V, ttlMs?: number, tags: string[] = []): void {
    const expiresAt =
      ttlMs !== undefined ? Date.now() + ttlMs : null;
    this.store.set(key, { value, expiresAt, tags });
  }

  /** 获取缓存值，过期则返回 undefined 并自动清除 */
  get(key: string): V | undefined {
    const entry = this.store.get(key);
    if (!entry) return undefined;
    if (this.isExpired(entry)) {
      this.store.delete(key);
      return undefined;
    }
    return entry.value;
  }

  /** 检查 key 是否存在且未过期 */
  has(key: string): boolean {
    return this.get(key) !== undefined;
  }

  /** 手动删除指定 key */
  invalidate(key: string): void {
    this.store.delete(key);
  }

  /** 删除所有带指定 tag 的 key */
  invalidateByTag(tag: string): void {
    for (const [key, entry] of this.store) {
      if (entry.tags.includes(tag)) {
        this.store.delete(key);
      }
    }
  }

  /** 清空所有缓存 */
  clear(): void {
    this.store.clear();
  }

  /** 返回当前有效缓存数量（自动清除过期项） */
  size(): number {
    const now = Date.now();
    let count = 0;
    for (const [key, entry] of this.store) {
      if (this.isExpired(entry)) {
        this.store.delete(key);
      } else {
        count++;
      }
    }
    return count;
  }

  private isExpired(entry: CacheEntry<V>): boolean {
    return entry.expiresAt !== null && Date.now() > entry.expiresAt;
  }
}
