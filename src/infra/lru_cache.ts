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
  /** 最大总大小（字节），undefined 表示无限制 */
  maxSizeBytes?: number;
  /** 大小计算函数 */
  sizeCalculation?: (value: any) => number;
}

interface CacheEntry<V> {
  value: V;
  createdAt: number;
  size: number;
}

export class LRUCache<V> {
  private cache = new Map<string, CacheEntry<V>>();
  public readonly capacity: number;
  public readonly options: LRUCacheOptions;
  private _hits = 0;
  private _misses = 0;
  public totalSize = 0;

  constructor(capacity: number, options: LRUCacheOptions = {}) {
    this.capacity = capacity;
    this.options = options;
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
    if (this.options.ttlMs !== undefined && Date.now() - entry.createdAt >= this.options.ttlMs) {
      this.cache.delete(key);
      this.totalSize -= entry.size;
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
    const size = this.options.sizeCalculation ? this.options.sizeCalculation(value) : 1;

    // 已存在则先删除（用于更新位置）
    if (this.cache.has(key)) {
      const old = this.cache.get(key)!;
      this.totalSize -= old.size;
      this.cache.delete(key);
    }

    // 容量检查：淘汰最久未使用（Map 的第一个元素）
    while (this.cache.size >= this.capacity) {
      const firstKey = this.cache.keys().next().value;
      if (firstKey !== undefined) {
        const entry = this.cache.get(firstKey)!;
        this.totalSize -= entry.size;
        this.cache.delete(firstKey);
      } else break;
    }

    // 大小检查：淘汰直到总大小满足限制
    if (this.options.maxSizeBytes !== undefined) {
      while (this.totalSize + size > this.options.maxSizeBytes && this.cache.size > 0) {
        const firstKey = this.cache.keys().next().value;
        if (firstKey !== undefined) {
          const entry = this.cache.get(firstKey)!;
          this.totalSize -= entry.size;
          this.cache.delete(firstKey);
        } else break;
      }
    }

    this.cache.set(key, { value, createdAt: Date.now(), size });
    this.totalSize += size;
  }

  /** 是否存在 */
  has(key: string): boolean {
    if (!this.cache.has(key)) return false;
    if (this.options.ttlMs !== undefined) {
      const entry = this.cache.get(key)!;
      if (Date.now() - entry.createdAt >= this.options.ttlMs) {
        this.totalSize -= entry.size;
        this.cache.delete(key);
        return false;
      }
    }
    return true;
  }

  /** 删除 */
  delete(key: string): boolean {
    const entry = this.cache.get(key);
    if (entry) {
      this.totalSize -= entry.size;
    }
    return this.cache.delete(key);
  }

  /** 清空 */
  clear(): void {
    this.cache.clear();
    this.totalSize = 0;
    this._hits = 0;
    this._misses = 0;
  }

  /** 所有键 */
  keys(): IterableIterator<string> {
    return this.cache.keys();
  }

  /** 所有条目 */
  entries(): IterableIterator<[string, V]> {
    const entries: Array<[string, V]> = [];
    for (const [key, entry] of this.cache.entries()) {
      entries.push([key, entry.value]);
    }
    return entries[Symbol.iterator]();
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
