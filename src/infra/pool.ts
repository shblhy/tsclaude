/**
 * 第1层：基础设施层 - Pool
 *
 * 核心职责：
 * - 资源池实现
 * - 复用资源，限制最大数量
 */

export interface PoolOptions<T> {
  create: () => Promise<T>;
  destroy: (resource: T) => Promise<void>;
  max: number;
}

export class Pool<T> {
  private available: T[] = [];
  private inUse = new Set<T>();
  private waiting: Array<(resource: T) => void> = [];

  constructor(private options: PoolOptions<T>) {}

  async acquire(): Promise<T> {
    if (this.available.length > 0) {
      const resource = this.available.pop()!;
      this.inUse.add(resource);
      return resource;
    }

    if (this.inUse.size < this.options.max) {
      const resource = await this.options.create();
      this.inUse.add(resource);
      return resource;
    }

    return new Promise<T>(resolve => {
      this.waiting.push(resolve);
    });
  }

  release(resource: T): void {
    this.inUse.delete(resource);

    const next = this.waiting.shift();
    if (next) {
      this.inUse.add(resource);
      next(resource);
    } else {
      this.available.push(resource);
    }
  }

  async use<R>(fn: (resource: T) => Promise<R>): Promise<R> {
    const resource = await this.acquire();
    try {
      return await fn(resource);
    } finally {
      this.release(resource);
    }
  }

  async drain(): Promise<void> {
    for (const resource of this.available) {
      await this.options.destroy(resource);
    }
    this.available = [];
  }
}
