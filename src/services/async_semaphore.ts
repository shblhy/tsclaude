/**
 * AsyncSemaphore - 异步信号量
 *
 * 控制并发访问数量，支持：
 * - acquire（等待获取许可）
 * - tryAcquire（非阻塞尝试）
 * - release（释放许可）
 * - runWith（自动 acquire/release 包装器）
 */

type Resolver = () => void;

export class AsyncSemaphore {
  private permits: number;
  private readonly maxPermits: number;
  private queue: Resolver[] = [];

  constructor(maxPermits: number) {
    if (maxPermits <= 0) throw new Error("maxPermits must be positive");
    this.maxPermits = maxPermits;
    this.permits = maxPermits;
  }

  /** 异步等待获取一个许可 */
  acquire(): Promise<void> {
    if (this.permits > 0) {
      this.permits--;
      return Promise.resolve();
    }
    return new Promise<void>(resolve => {
      this.queue.push(resolve);
    });
  }

  /** 非阻塞尝试获取许可，成功返回 true */
  tryAcquire(): boolean {
    if (this.permits > 0) {
      this.permits--;
      return true;
    }
    return false;
  }

  /** 释放一个许可 */
  release(): void {
    if (this.queue.length > 0) {
      const next = this.queue.shift()!;
      next();
    } else {
      this.permits = Math.min(this.permits + 1, this.maxPermits);
    }
  }

  /** 当前可用许可数 */
  available(): number {
    return this.permits;
  }

  /** 自动获取和释放许可，执行 fn */
  async runWith<T>(fn: () => Promise<T>): Promise<T> {
    await this.acquire();
    try {
      return await fn();
    } finally {
      this.release();
    }
  }
}
