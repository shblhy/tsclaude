/**
 * DebounceManager - 防抖管理器
 *
 * 管理多个命名防抖函数，支持：
 * - 创建带命名 key 的防抖函数
 * - cancel / flush / isPending / cancelAll
 */

interface DebouncedEntry {
  timer: ReturnType<typeof setTimeout>;
  fn: () => void;
}

export class DebounceManager {
  private pending = new Map<string, DebouncedEntry>();

  /**
   * 创建（或重用）与 key 关联的防抖函数。
   * 每次调用返回的函数时，都会重置计时器。
   */
  debounce(key: string, callback: () => void, waitMs: number): () => void {
    return () => {
      // 清除已有计时器
      const existing = this.pending.get(key);
      if (existing) {
        clearTimeout(existing.timer);
      }

      const timer = setTimeout(() => {
        this.pending.delete(key);
        callback();
      }, waitMs);

      this.pending.set(key, { timer, fn: callback });
    };
  }

  /** 取消指定 key 的待执行调用 */
  cancel(key: string): void {
    const entry = this.pending.get(key);
    if (entry) {
      clearTimeout(entry.timer);
      this.pending.delete(key);
    }
  }

  /** 立即执行指定 key 的待执行调用（若存在） */
  flush(key: string): void {
    const entry = this.pending.get(key);
    if (entry) {
      clearTimeout(entry.timer);
      this.pending.delete(key);
      entry.fn();
    }
  }

  /** 检查指定 key 是否有待执行的调用 */
  isPending(key: string): boolean {
    return this.pending.has(key);
  }

  /** 取消所有待执行调用 */
  cancelAll(): void {
    for (const entry of this.pending.values()) {
      clearTimeout(entry.timer);
    }
    this.pending.clear();
  }
}
