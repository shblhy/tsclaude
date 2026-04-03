/**
 * SlidingWindowCounter - 滑动窗口计数器
 *
 * 在固定时间窗口内统计事件数量，过期事件自动移出窗口。
 * 常用于限流、频率统计等场景。
 */

interface TimestampEntry {
  timestamp: number;
  value: number;
}

export class SlidingWindowCounter {
  private windowMs: number;
  private entries: TimestampEntry[] = [];

  constructor(windowMs: number) {
    this.windowMs = windowMs;
  }

  /** 记录一次事件，value 为增量（默认 1） */
  increment(value = 1): void {
    const now = Date.now();
    this.entries.push({ timestamp: now, value });
    this.evict(now);
  }

  /** 返回当前窗口内的事件总计数 */
  count(): number {
    this.evict(Date.now());
    return this.entries.reduce((sum, e) => sum + e.value, 0);
  }

  /** 判断当前计数是否超过 threshold（严格大于） */
  isExceeding(threshold: number): boolean {
    return this.count() > threshold;
  }

  /** 清空所有记录 */
  reset(): void {
    this.entries = [];
  }

  /** 移除超出窗口的旧记录 */
  private evict(now: number): void {
    const cutoff = now - this.windowMs;
    this.entries = this.entries.filter((e) => e.timestamp > cutoff);
  }
}
