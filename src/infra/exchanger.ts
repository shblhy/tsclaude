/**
 * 第1层：基础设施层 - Exchanger
 *
 * 核心职责：
 * - 两个线程/任务之间交换数据的同步点
 * - 第一个到达的等待第二个，交换数据后同时返回
 * - 支持超时机制
 */

export class Exchanger<T> {
  private waiting: { value: T; resolve: (value: T) => void; reject: (err: Error) => void } | null = null;

  async exchange(value: T, timeout?: number): Promise<T> {
    if (this.waiting) {
      const partner = this.waiting;
      this.waiting = null;
      partner.resolve(value);
      return partner.value;
    }

    return new Promise<T>((resolve, reject) => {
      this.waiting = { value, resolve, reject };

      if (timeout !== undefined) {
        const timer = setTimeout(() => {
          if (this.waiting?.resolve === resolve) {
            this.waiting = null;
            reject(new Error('Exchange timeout'));
          }
        }, timeout);

        const originalResolve = resolve;
        this.waiting.resolve = (val: T) => {
          clearTimeout(timer);
          originalResolve(val);
        };
      }
    });
  }
}
