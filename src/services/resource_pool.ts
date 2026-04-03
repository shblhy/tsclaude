/**
 * 第3层：业务逻辑层 - 资源池
 *
 * 核心职责：
 * - 资源复用
 * - 并发控制
 * - 资源验证
 */

export interface PoolOptions<T> {
  create: () => Promise<T>;
  destroy?: (resource: T) => Promise<void>;
  validate?: (resource: T) => Promise<boolean>;
  max: number;
  min?: number;
}

export class ResourcePool<T> {
  private available: T[] = [];
  private inUse = new Set<T>();
  private waiting: Array<(resource: T) => void> = [];
  private options: PoolOptions<T>;
  private createdCount = 0;

  constructor(options: PoolOptions<T>) {
    this.options = options;
  }

  async acquire(): Promise<T> {
    // Try to get from available pool
    while (this.available.length > 0) {
      const resource = this.available.pop()!;

      // Validate if validator exists
      if (this.options.validate) {
        const valid = await this.options.validate(resource);
        if (!valid) {
          if (this.options.destroy) {
            await this.options.destroy(resource);
          }
          continue;
        }
      }

      this.inUse.add(resource);
      return resource;
    }

    // Create new if under limit
    if (this.inUse.size < this.options.max) {
      const resource = await this.options.create();
      this.createdCount++;
      this.inUse.add(resource);
      return resource;
    }

    // Wait for available resource
    return new Promise<T>((resolve) => {
      this.waiting.push(resolve);
    });
  }

  release(resource: T): void {
    if (!this.inUse.has(resource)) return;

    this.inUse.delete(resource);

    // Give to waiting consumer
    const waiter = this.waiting.shift();
    if (waiter) {
      this.inUse.add(resource);
      waiter(resource);
      return;
    }

    // Return to pool
    this.available.push(resource);
  }

  async drain(): Promise<void> {
    // Destroy all available
    for (const resource of this.available) {
      if (this.options.destroy) {
        await this.options.destroy(resource);
      }
    }

    // Destroy all in use
    for (const resource of this.inUse) {
      if (this.options.destroy) {
        await this.options.destroy(resource);
      }
    }

    this.available = [];
    this.inUse.clear();
    this.waiting = [];
  }

  get size(): number {
    return this.available.length + this.inUse.size;
  }

  get availableCount(): number {
    return this.available.length;
  }

  get created(): number {
    return this.createdCount;
  }
}
