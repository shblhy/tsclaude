/**
 * 第1层：基础设施层 - SlidingWindow
 *
 * 核心职责：
 * - 滑动窗口算法
 * - 时间窗口内事件统计
 * - 速率计算
 */

type Event = {
  value: number;
  timestamp: number;
};

export class SlidingWindow {
  private events: Event[] = [];

  constructor(private windowMs: number) {}

  add(value: number): void {
    this.cleanup();
    this.events.push({ value, timestamp: Date.now() });
  }

  count(): number {
    this.cleanup();
    return this.events.length;
  }

  sum(): number {
    this.cleanup();
    return this.events.reduce((acc, e) => acc + e.value, 0);
  }

  rate(): number {
    this.cleanup();
    if (this.events.length === 0) return 0;
    const duration = Date.now() - this.events[0].timestamp;
    return duration > 0 ? (this.events.length / duration) * 1000 : 0;
  }

  private cleanup(): void {
    const cutoff = Date.now() - this.windowMs;
    this.events = this.events.filter(e => e.timestamp > cutoff);
  }
}
