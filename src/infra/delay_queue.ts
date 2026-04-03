/**
 * 第1层：基础设施层 - DelayQueue
 *
 * 核心职责：
 * - 延迟队列，元素在指定延迟后才能被取出
 * - 按到期时间排序，最早到期的先出队
 * - 队列空或未到期时取出操作阻塞
 */

interface DelayedItem<T> {
  value: T;
  expireAt: number;
}

export class DelayQueue<T> {
  private items: DelayedItem<T>[] = [];
  private waiting: ((value: T) => void)[] = [];

  offer(value: T, delayMs: number): void {
    const expireAt = Date.now() + delayMs;
    const item: DelayedItem<T> = { value, expireAt };

    const index = this.items.findIndex(i => i.expireAt > expireAt);
    if (index === -1) {
      this.items.push(item);
    } else {
      this.items.splice(index, 0, item);
    }

    this.tryDeliver();
  }

  async take(): Promise<T> {
    const ready = this.getReadyItem();
    if (ready) {
      return ready;
    }

    return new Promise<T>(resolve => {
      this.waiting.push(resolve);
      this.tryDeliver();
    });
  }

  private getReadyItem(): T | null {
    if (this.items.length === 0) {
      return null;
    }

    const now = Date.now();
    if (this.items[0].expireAt <= now) {
      return this.items.shift()!.value;
    }

    return null;
  }

  private tryDeliver(): void {
    if (this.waiting.length === 0 || this.items.length === 0) {
      return;
    }

    const now = Date.now();
    const item = this.items[0];

    if (item.expireAt <= now) {
      const resolve = this.waiting.shift()!;
      this.items.shift();
      resolve(item.value);
    } else {
      const delay = item.expireAt - now;
      setTimeout(() => this.tryDeliver(), delay);
    }
  }

  size(): number {
    return this.items.length;
  }

  isEmpty(): boolean {
    return this.items.length === 0;
  }
}
