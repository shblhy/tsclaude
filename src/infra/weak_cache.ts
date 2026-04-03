/**
 * 第1层：基础设施层 - WeakCache
 *
 * 核心职责：
 * - 基于 WeakMap 的缓存
 * - 自动垃圾回收
 * - 只支持对象作为键
 */

export class WeakCache<K extends object, V> {
  private cache = new WeakMap<K, V>();

  set(key: K, value: V): void {
    this.cache.set(key, value);
  }

  get(key: K): V | undefined {
    return this.cache.get(key);
  }

  has(key: K): boolean {
    return this.cache.has(key);
  }

  delete(key: K): boolean {
    return this.cache.delete(key);
  }
}
