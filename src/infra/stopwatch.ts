/**
 * 第1层：基础设施层 - Stopwatch
 *
 * 核心职责：
 * - 计时器，测量时间间隔
 * - 支持启动、停止、重置
 * - 累计多次运行时间
 */

export class Stopwatch {
  private startTime: number = 0;
  private totalElapsed: number = 0;
  private running: boolean = false;

  start(): void {
    if (!this.running) {
      this.startTime = Date.now();
      this.running = true;
    }
  }

  stop(): void {
    if (this.running) {
      this.totalElapsed += Date.now() - this.startTime;
      this.running = false;
    }
  }

  reset(): void {
    this.startTime = 0;
    this.totalElapsed = 0;
    this.running = false;
  }

  restart(): void {
    this.reset();
    this.start();
  }

  elapsed(): number {
    if (this.running) {
      return this.totalElapsed + (Date.now() - this.startTime);
    }
    return this.totalElapsed;
  }

  isRunning(): boolean {
    return this.running;
  }
}
