/**
 * 流式输出速度追踪器
 *
 * 实时跟踪流式生成的速度（chars/sec, tokens/sec）
 * 在流式输出结束后显示性能统计
 */

export interface SpeedStats {
  totalChars: number;
  estimatedTokens: number;
  elapsedMs: number;
  charsPerSecond: number;
  tokensPerSecond: number;
}

export class StreamSpeedTracker {
  private startTime: number = 0;
  private totalChars: number = 0;
  private started: boolean = false;

  /** 开始追踪（重置所有计数器） */
  start(): void {
    this.startTime = Date.now();
    this.totalChars = 0;
    this.started = true;
  }

  /** 添加接收到的字符数 */
  addChars(count: number): void {
    this.totalChars += count;
  }

  /** 获取当前统计 */
  getStats(): SpeedStats {
    if (!this.started) {
      return { totalChars: 0, estimatedTokens: 0, elapsedMs: 0, charsPerSecond: 0, tokensPerSecond: 0 };
    }

    const elapsedMs = Math.max(Date.now() - this.startTime, 1); // 避免除零
    const elapsedSec = elapsedMs / 1000;
    const estimatedTokens = Math.round(this.totalChars / 3.5);
    const charsPerSecond = Math.round(this.totalChars / elapsedSec);
    const tokensPerSecond = Math.round(estimatedTokens / elapsedSec);

    return {
      totalChars: this.totalChars,
      estimatedTokens,
      elapsedMs,
      charsPerSecond,
      tokensPerSecond,
    };
  }

  /** 格式化速度显示 */
  formatSpeed(): string {
    const stats = this.getStats();
    if (stats.elapsedMs < 100) return '';
    return `~${stats.tokensPerSecond} tok/s`;
  }

  /** 重置 */
  reset(): void {
    this.startTime = 0;
    this.totalChars = 0;
    this.started = false;
  }
}
