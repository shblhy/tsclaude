/**
 * SlidingWindowCounter - 滑动窗口计数器
 *
 * 基于时间窗口的请求计数，用于限流和统计。
 * 支持毫秒级精度，自动过期旧条目。
 */

export interface WindowEntry {
  timestamp: number;
  count: number;
}

export class SlidingWindowCounter {
  private entries: WindowEntry[] = [];
  private readonly windowMs: number;

  constructor(windowMs: number) {
    this.windowMs = windowMs;
  }

  /** 记录 count 次事件（默认 1） */
  record(count: number = 1, now: number = Date.now()): void {
    this.evict(now);
    this.entries.push({ timestamp: now, count });
  }

  /** 获取当前窗口内的总计数 */
  getCount(now: number = Date.now()): number {
    this.evict(now);
    return this.entries.reduce((sum, e) => sum + e.count, 0);
  }

  /** 判断当前窗口内计数是否超过阈值 */
  isExceeded(limit: number, now: number = Date.now()): boolean {
    return this.getCount(now) >= limit;
  }

  /** 清空所有记录 */
  reset(): void {
    this.entries = [];
  }

  /** 获取窗口内的条目数量（去重） */
  getEntryCount(now: number = Date.now()): number {
    this.evict(now);
    return this.entries.length;
  }

  private evict(now: number): void {
    const cutoff = now - this.windowMs;
    this.entries = this.entries.filter(e => e.timestamp > cutoff);
  }
}
