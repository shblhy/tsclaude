/**
 * 第1层：基础设施层 - ForkJoinPool
 *
 * 核心职责：
 * - Fork/Join 线程池，用于并行任务分解
 * - 限制并发数，任务队列管理
 * - 支持递归任务分解
 */

export class ForkJoinPool {
  private poolSize: number;
  private active = 0;
  private queue: Array<() => void> = [];

  constructor(parallelism: number) {
    this.poolSize = parallelism;
  }

  async submit<T>(task: () => Promise<T>): Promise<T> {
    if (this.active < this.poolSize) {
      return this.execute(task);
    }

    return new Promise<T>((resolve, reject) => {
      this.queue.push(async () => {
        try {
          const result = await this.execute(task);
          resolve(result);
        } catch (err) {
          reject(err);
        }
      });
    });
  }

  private async execute<T>(task: () => Promise<T>): Promise<T> {
    this.active++;
    try {
      return await task();
    } finally {
      this.active--;
      this.processQueue();
    }
  }

  private processQueue(): void {
    if (this.queue.length > 0 && this.active < this.poolSize) {
      const next = this.queue.shift()!;
      next();
    }
  }

  getPoolSize(): number {
    return this.poolSize;
  }
}
