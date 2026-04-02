/**
 * 第1层：基础设施层 - LRU 缓存
 *
 * 基于 Map 的 LRU（最近最少使用）缓存：
 * - 固定容量，超出淘汰最久未使用
 * - 可选 TTL 过期
 * - 命中/未命中统计
 * - O(1) get/set/delete
 */

export interface LRUCacheOptions {
  /** TTL（毫秒），undefined 表示无过期 */
  ttlMs?: number;
}

interface CacheEntry<V> {
  value: V;
  createdAt: number;
}

export class LRUCache<V> {
  private cache = new Map<string, CacheEntry<V>>();
  private capacity: number;
  private ttlMs?: number;
  private _hits = 0;
  private _misses = 0;

  constructor(capacity: number, options: LRUCacheOptions = {}) {
    this.capacity = capacity;
    this.ttlMs = options.ttlMs;
  }

  get size(): number {
    return this.cache.size;
  }

  /** 获取值，命中则提升为最近使用 */
  get(key: string): V | undefined {
    const entry = this.cache.get(key);
    if (!entry) {
      this._misses++;
      return undefined;
    }

    // TTL 检查
    if (this.ttlMs !== undefined && Date.now() - entry.createdAt >= this.ttlMs) {
      this.cache.delete(key);
      this._misses++;
      return undefined;
    }

    // 提升为最近使用：删除再添加（Map 保持插入顺序）
    this.cache.delete(key);
    this.cache.set(key, entry);
    this._hits++;
    return entry.value;
  }

  /** 设置值 */
  set(key: string, value: V): void {
    // 已存在则先删除（用于更新位置）
    if (this.cache.has(key)) {
      this.cache.delete(key);
    }

    // 容量检查：淘汰最久未使用（Map 的第一个元素）
    while (this.cache.size >= this.capacity) {
      const firstKey = this.cache.keys().next().value;
      if (firstKey !== undefined) this.cache.delete(firstKey);
      else break;
    }

    this.cache.set(key, { value, createdAt: Date.now() });
  }

  /** 是否存在 */
  has(key: string): boolean {
    if (!this.cache.has(key)) return false;
    if (this.ttlMs !== undefined) {
      const entry = this.cache.get(key)!;
      if (Date.now() - entry.createdAt >= this.ttlMs) {
        this.cache.delete(key);
        return false;
      }
    }
    return true;
  }

  /** 删除 */
  delete(key: string): boolean {
    return this.cache.delete(key);
  }

  /** 清空 */
  clear(): void {
    this.cache.clear();
    this._hits = 0;
    this._misses = 0;
  }

  /** 所有键 */
  keys(): string[] {
    return [...this.cache.keys()];
  }

  /** 统计 */
  stats(): { size: number; hits: number; misses: number; hitRate: number } {
    const total = this._hits + this._misses;
    return {
      size: this.cache.size,
      hits: this._hits,
      misses: this._misses,
      hitRate: total > 0 ? this._hits / total : 0,
    };
  }
}
