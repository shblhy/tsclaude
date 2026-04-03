/**
 * 第1层：基础设施层 - ConditionVariable
 *
 * 核心职责：
 * - 条件变量，用于线程间基于条件的同步
 * - 等待条件满足，条件不满足时阻塞
 * - 支持单个通知和广播通知
 */

export class ConditionVariable {
  private waiters: Array<{ condition: () => boolean; resolve: () => void }> = [];

  async wait(condition: () => boolean): Promise<void> {
    if (condition()) {
      return Promise.resolve();
    }

    return new Promise<void>(resolve => {
      this.waiters.push({ condition, resolve });
    });
  }

  notify(): void {
    const index = this.waiters.findIndex(w => w.condition());
    if (index !== -1) {
      const waiter = this.waiters.splice(index, 1)[0];
      waiter.resolve();
    }
  }

  notifyAll(): void {
    const satisfied = this.waiters.filter(w => w.condition());
    this.waiters = this.waiters.filter(w => !w.condition());
    for (const waiter of satisfied) {
      waiter.resolve();
    }
  }
}
