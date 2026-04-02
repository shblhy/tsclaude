/**
 * 第1层：基础设施层 - Barrier
 *
 * 核心职责：
 * - 同步屏障，用于多个任务在某个点同步等待
 * - 当所有参与方都到达屏障时，同时释放所有等待者
 * - 可重用，释放后自动重置
 */

export class Barrier {
  private waiting: (() => void)[] = [];
  private count = 0;

  constructor(private parties: number) {}

  async wait(): Promise<void> {
    this.count++;
    if (this.count === this.parties) {
      this.count = 0;
      for (const resolve of this.waiting) {
        resolve();
      }
      this.waiting = [];
      return Promise.resolve();
    }
    return new Promise<void>(resolve => {
      this.waiting.push(resolve);
    });
  }

  reset(): void {
    this.count = 0;
    this.waiting = [];
  }

  getParties(): number {
    return this.parties;
  }

  getNumberWaiting(): number {
    return this.count;
  }
}
