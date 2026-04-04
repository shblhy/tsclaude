/**
 * AsyncSemaphore - 异步信号量
 *
 * 控制并发数量的异步工具，支持 acquire/release 和 runExclusive 接口。
 */

export class AsyncSemaphore {
  private permits: number;
  private waitQueue: Array<() => void> = [];

  constructor(private readonly maxPermits: number) {
    this.permits = maxPermits;
  }

  /** 获取一个许可，返回 release 函数 */
  async acquire(): Promise<() => void> {
    if (this.permits > 0) {
      this.permits--;
      return () => this.release();
    }
    return new Promise<() => void>(resolve => {
      this.waitQueue.push(() => {
        this.permits--;
        resolve(() => this.release());
      });
    });
  }

  /** 在信号量保护下运行函数，自动释放 */
  async runExclusive<T>(fn: () => Promise<T>): Promise<T> {
    const release = await this.acquire();
    try {
      return await fn();
    } finally {
      release();
    }
  }

  /** 返回当前可用许可数 */
  available(): number {
    return this.permits;
  }

  private release(): void {
    if (this.waitQueue.length > 0) {
      const next = this.waitQueue.shift()!;
      next();
    } else {
      this.permits++;
    }
  }
}
