/**
 * 第1层：基础设施层 - Phaser
 *
 * 核心职责：
 * - 多阶段同步屏障，支持动态注册/注销参与方
 * - 每个阶段等待所有参与方到达后自动推进
 * - 支持到达但不等待、到达并注销等操作
 */

export class Phaser {
  private phase = 0;
  private parties: number;
  private unarrived: number;
  private waiting: (() => void)[] = [];
  private terminated = false;

  constructor(parties: number) {
    this.parties = parties;
    this.unarrived = parties;
  }

  arrive(): number {
    if (this.terminated) return this.phase;

    this.unarrived--;
    if (this.unarrived === 0) {
      this.advance();
    }
    return this.phase;
  }

  async arriveAndAwaitAdvance(): Promise<number> {
    if (this.terminated) return this.phase;

    const currentPhase = this.phase;
    this.unarrived--;

    if (this.unarrived === 0) {
      this.advance();
      return this.phase;
    }

    return new Promise<number>(resolve => {
      this.waiting.push(() => resolve(this.phase));
    });
  }

  arriveAndDeregister(): number {
    if (this.terminated) return this.phase;

    this.parties--;
    this.unarrived--;

    if (this.parties === 0) {
      this.terminated = true;
      this.releaseWaiting();
    } else if (this.unarrived === 0) {
      this.advance();
    }

    return this.phase;
  }

  register(): number {
    if (this.terminated) return this.phase;
    this.parties++;
    this.unarrived++;
    return this.phase;
  }

  private advance(): void {
    this.phase++;
    this.unarrived = this.parties;
    this.releaseWaiting();
  }

  private releaseWaiting(): void {
    for (const resolve of this.waiting) {
      resolve();
    }
    this.waiting = [];
  }

  getPhase(): number {
    return this.phase;
  }

  getRegisteredParties(): number {
    return this.parties;
  }

  getUnarrivedParties(): number {
    return this.unarrived;
  }

  isTerminated(): boolean {
    return this.terminated;
  }
}
