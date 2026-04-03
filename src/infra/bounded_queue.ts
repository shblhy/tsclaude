/**
 * 第1层：基础设施层 - BoundedQueue
 *
 * 核心职责：
 * - 有界阻塞队列，容量固定
 * - 队列满时入队阻塞，队列空时出队阻塞
 * - 支持多生产者多消费者场景
 */

export class BoundedQueue<T> {
  private items: T[] = [];
  private maxSize: number;
  private waitingEnqueue: (() => void)[] = [];
  private waitingDequeue: ((value: T) => void)[] = [];

  constructor(capacity: number) {
    this.maxSize = capacity;
  }

  async enqueue(item: T): Promise<void> {
    if (this.items.length < this.maxSize) {
      this.items.push(item);
      if (this.waitingDequeue.length > 0) {
        const resolve = this.waitingDequeue.shift()!;
        const value = this.items.shift()!;
        resolve(value);
      }
      return;
    }

    return new Promise<void>(resolve => {
      this.waitingEnqueue.push(() => {
        this.items.push(item);
        resolve();
      });
    });
  }

  async dequeue(): Promise<T> {
    if (this.items.length > 0) {
      const value = this.items.shift()!;
      if (this.waitingEnqueue.length > 0) {
        const resolve = this.waitingEnqueue.shift()!;
        resolve();
      }
      return value;
    }

    return new Promise<T>(resolve => {
      this.waitingDequeue.push(resolve);
    });
  }

  size(): number {
    return this.items.length;
  }

  capacity(): number {
    return this.maxSize;
  }

  isEmpty(): boolean {
    return this.items.length === 0;
  }

  isFull(): boolean {
    return this.items.length === this.maxSize;
  }
}
