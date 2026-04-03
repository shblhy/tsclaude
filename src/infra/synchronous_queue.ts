/**
 * 第1层：基础设施层 - SynchronousQueue
 *
 * 核心职责：
 * - 同步队列，容量为0，不存储元素
 * - 生产者和消费者必须同时到达才能完成传递
 * - 用于线程间直接传递数据
 */

export class SynchronousQueue<T> {
  private waitingProducers: Array<{ value: T; resolve: () => void }> = [];
  private waitingConsumers: Array<(value: T) => void> = [];

  async put(value: T): Promise<void> {
    if (this.waitingConsumers.length > 0) {
      const consumer = this.waitingConsumers.shift()!;
      consumer(value);
      return;
    }

    return new Promise<void>(resolve => {
      this.waitingProducers.push({ value, resolve });
    });
  }

  async take(): Promise<T> {
    if (this.waitingProducers.length > 0) {
      const producer = this.waitingProducers.shift()!;
      producer.resolve();
      return producer.value;
    }

    return new Promise<T>(resolve => {
      this.waitingConsumers.push(resolve);
    });
  }

  size(): number {
    return 0;
  }

  isEmpty(): boolean {
    return true;
  }
}
