/**
 * 第1层：基础设施层 - Bulkhead
 *
 * 核心职责：
 * - 舱壁隔离模式
 * - 限制并发执行数
 * - 防止资源耗尽
 */

export class Bulkhead {
  private running = 0;
  private queue: Array<() => void> = [];
  private metrics = { executed: 0, rejected: 0 };

  constructor(
    private maxConcurrent: number,
    private maxQueue: number = Infinity
  ) {}

  async execute<T>(fn: () => Promise<T>): Promise<T> {
    if (this.running >= this.maxConcurrent) {
      if (this.queue.length >= this.maxQueue) {
        this.metrics.rejected++;
        throw new Error('Bulkhead queue full');
      }
      await new Promise<void>(resolve => this.queue.push(resolve));
    }

    this.running++;
    try {
      const result = await fn();
      this.metrics.executed++;
      return result;
    } finally {
      this.running--;
      this.queue.shift()?.();
    }
  }

  getMetrics() {
    return { ...this.metrics };
  }
}
