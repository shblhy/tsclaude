/**
 * LRUCache - 最近最少使用缓存
 *
 * 基于 Map（插入顺序）实现 O(1) 访问的 LRU 缓存。
 * 当容量满时自动淘汰最久未访问的条目。
 */

export class LRUCache<K, V> {
  private readonly capacity: number;
  private cache: Map<K, V>;

  constructor(capacity: number) {
    if (capacity <= 0) throw new Error('Capacity must be positive');
    this.capacity = capacity;
    this.cache = new Map();
  }

  /** 获取值，并将其移到最近使用位置 */
  get(key: K): V | undefined {
    if (!this.cache.has(key)) return undefined;
    const value = this.cache.get(key)!;
    // 重新插入以更新访问顺序
    this.cache.delete(key);
    this.cache.set(key, value);
    return value;
  }

  /** 设置键值对，超容时淘汰最旧条目 */
  set(key: K, value: V): void {
    if (this.cache.has(key)) {
      this.cache.delete(key);
    } else if (this.cache.size >= this.capacity) {
      // 删除最旧（第一个）条目
      this.cache.delete(this.cache.keys().next().value);
    }
    this.cache.set(key, value);
  }

  /** 检查 key 是否存在（不更新访问顺序） */
  has(key: K): boolean {
    return this.cache.has(key);
  }

  /** 删除指定 key */
  delete(key: K): boolean {
    return this.cache.delete(key);
  }

  /** 获取当前缓存大小 */
  get size(): number {
    return this.cache.size;
  }

  /** 清空缓存 */
  clear(): void {
    this.cache.clear();
  }

  /** 获取所有键（从最旧到最新） */
  keys(): K[] {
    return Array.from(this.cache.keys());
  }
}
