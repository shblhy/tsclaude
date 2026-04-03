/**
 * FixedWindowCounter - 固定窗口计数器
 *
 * 基于固定时间窗口的请求计数。
 * 窗口按时间对齐（如整分钟、整小时），实现简单高效。
 */

export class FixedWindowCounter {
  private count: number = 0;
  private windowStart: number;
  private readonly windowMs: number;

  constructor(windowMs: number, now: number = Date.now()) {
    this.windowMs = windowMs;
    this.windowStart = Math.floor(now / windowMs) * windowMs;
  }

  /** 记录 n 次事件，如果窗口已过期则自动重置 */
  record(n: number = 1, now: number = Date.now()): void {
    this.maybeReset(now);
    this.count += n;
  }

  /** 获取当前窗口内的计数 */
  getCount(now: number = Date.now()): number {
    this.maybeReset(now);
    return this.count;
  }

  /** 判断是否超过限制 */
  isExceeded(limit: number, now: number = Date.now()): boolean {
    return this.getCount(now) >= limit;
  }

  /** 获取当前窗口的起始时间 */
  getWindowStart(): number {
    return this.windowStart;
  }

  /** 获取当前窗口的结束时间 */
  getWindowEnd(): number {
    return this.windowStart + this.windowMs;
  }

  /** 强制重置 */
  reset(now: number = Date.now()): void {
    this.windowStart = Math.floor(now / this.windowMs) * this.windowMs;
    this.count = 0;
  }

  private maybeReset(now: number): void {
    if (now >= this.windowStart + this.windowMs) {
      this.reset(now);
    }
  }
}
