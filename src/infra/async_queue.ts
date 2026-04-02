/**
 * 第1层：基础设施层 - AsyncQueue
 *
 * 核心职责：
 * - 异步队列，支持等待式出队
 * - 当队列为空时，dequeue 会等待直到有新元素
 * - 用于生产者-消费者模式
 */

export class AsyncQueue<T> {
  private items: T[] = [];
  private resolvers: ((value: T) => void)[] = [];

  enqueue(item: T): void {
    if (this.resolvers.length > 0) {
      const resolve = this.resolvers.shift()!;
      resolve(item);
    } else {
      this.items.push(item);
    }
  }

  dequeue(): Promise<T> {
    if (this.items.length > 0) {
      return Promise.resolve(this.items.shift()!);
    }
    return new Promise<T>(resolve => {
      this.resolvers.push(resolve);
    });
  }

  size(): number {
    return this.items.length;
  }

  isEmpty(): boolean {
    return this.items.length === 0;
  }

  clear(): void {
    this.items = [];
  }
}
