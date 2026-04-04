/**
 * Semaphore - 信号量
 *
 * 控制并发数量的异步信号量，支持 acquire/release 和 run 包装器。
 */

export class Semaphore {
  private permits: number;
  private queue: Array<() => void> = [];

  constructor(private readonly concurrency: number) {
    this.permits = concurrency;
  }

  acquire(): Promise<() => void> {
    if (this.permits > 0) {
      this.permits--;
      return Promise.resolve(() => this.release());
    }
    return new Promise((resolve) => {
      this.queue.push(() => {
        this.permits--;
        resolve(() => this.release());
      });
    });
  }

  available(): number {
    return this.permits;
  }

  async run<T>(fn: () => Promise<T>): Promise<T> {
    const release = await this.acquire();
    try {
      return await fn();
    } finally {
      release();
    }
  }

  private release(): void {
    if (this.queue.length > 0) {
      const next = this.queue.shift()!;
      next();
    } else {
      this.permits++;
    }
  }
}
