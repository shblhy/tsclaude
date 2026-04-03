/**
 * PromptCacheManager - 提示词缓存管理器
 *
 * 对应 Claude Code 中对重复 prompt 进行内存缓存的功能。
 * 支持基于 key 的 get/set/delete，可选的最大容量（FIFO 淘汰策略）。
 */

export interface PromptCacheOptions {
  /** 最大缓存条目数，超出时淘汰最早插入的条目（FIFO）；不设则无限制 */
  maxSize?: number;
}

export class PromptCacheManager {
  private readonly store = new Map<string, string>();
  private readonly maxSize: number | undefined;

  constructor(options: PromptCacheOptions = {}) {
    this.maxSize = options.maxSize;
  }

  /** 获取缓存值，未命中返回 undefined */
  get(key: string): string | undefined {
    return this.store.get(key);
  }

  /**
   * 设置缓存值。
   * 如果超出 maxSize，淘汰最早插入的条目（Map 的插入顺序）。
   */
  set(key: string, value: string): void {
    // 若 key 已存在，先删除以刷新插入顺序（update 不算新增）
    if (this.store.has(key)) {
      this.store.delete(key);
    } else if (this.maxSize !== undefined && this.store.size >= this.maxSize) {
      // 淘汰最早插入的条目
      const firstKey = this.store.keys().next().value;
      if (firstKey !== undefined) this.store.delete(firstKey);
    }
    this.store.set(key, value);
  }

  /** 是否存在该 key */
  has(key: string): boolean {
    return this.store.has(key);
  }

  /** 删除指定 key */
  delete(key: string): void {
    this.store.delete(key);
  }

  /** 清空所有缓存 */
  clear(): void {
    this.store.clear();
  }

  /** 返回当前缓存条目数 */
  size(): number {
    return this.store.size;
  }
}
