/**
 * CacheLruEviction - LRU 缓存淘汰策略
 *
 * 实现最近最少使用（LRU, Least Recently Used）缓存。
 * 利用 ES6 Map 保持插入顺序特性实现 O(1) get/set。
 */

export class CacheLruEviction<K, V> {
  private capacity: number;
  private cache: Map<K, V>;

  constructor(capacity: number) {
    if (capacity <= 0) throw new Error('Capacity must be positive');
    this.capacity = capacity;
    this.cache = new Map();
  }

  /** 获取值，同时更新访问顺序 */
  get(key: K): V | undefined {
    if (!this.cache.has(key)) return undefined;
    const value = this.cache.get(key)!;
    // 移到末尾（最近使用）
    this.cache.delete(key);
    this.cache.set(key, value);
    return value;
  }

  /** 设置键值，如超出容量则淘汰最久未使用的项 */
  set(key: K, value: V): void {
    if (this.cache.has(key)) {
      this.cache.delete(key);
    } else if (this.cache.size >= this.capacity) {
      // Map 迭代顺序即插入顺序，第一个 key 是最久未使用
      const lruKey = this.cache.keys().next().value as K;
      this.cache.delete(lruKey);
    }
    this.cache.set(key, value);
  }

  /** 检查 key 是否存在 */
  has(key: K): boolean {
    return this.cache.has(key);
  }

  /** 删除指定 key */
  delete(key: K): boolean {
    return this.cache.delete(key);
  }

  /** 获取当前缓存项数 */
  size(): number {
    return this.cache.size;
  }

  /** 清空缓存 */
  clear(): void {
    this.cache.clear();
  }
}
