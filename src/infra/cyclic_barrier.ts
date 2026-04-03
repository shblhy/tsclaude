/**
 * 第1层：基础设施层 - CyclicBarrier
 *
 * 核心职责：
 * - 循环屏障，可重用的同步屏障
 * - 所有参与方到达后执行可选的屏障动作
 * - 自动重置，支持多轮同步
 */

export class CyclicBarrier {
  private parties: number;
  private count: number;
  private waiting: (() => void)[] = [];
  private barrierAction?: () => void;

  constructor(parties: number, barrierAction?: () => void) {
    this.parties = parties;
    this.count = parties;
    this.barrierAction = barrierAction;
  }

  async await(): Promise<void> {
    this.count--;

    if (this.count === 0) {
      if (this.barrierAction) {
        this.barrierAction();
      }

      this.count = this.parties;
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
    this.count = this.parties;
    this.waiting = [];
  }

  getParties(): number {
    return this.parties;
  }

  getNumberWaiting(): number {
    return this.parties - this.count;
  }
}
