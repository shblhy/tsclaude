/**
 * 第1层：基础设施层 - Queue
 *
 * 核心职责：
 * - FIFO 队列实现
 * - enqueue/dequeue/peek/isEmpty/clear
 */

export class Queue<T> {
  private items: T[] = [];

  enqueue(item: T): void {
    this.items.push(item);
  }

  dequeue(): T | undefined {
    return this.items.shift();
  }

  peek(): T | undefined {
    return this.items[0];
  }

  isEmpty(): boolean {
    return this.items.length === 0;
  }

  size(): number {
    return this.items.length;
  }

  clear(): void {
    this.items = [];
  }
}
