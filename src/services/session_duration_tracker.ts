/**
 * 第3层：业务逻辑层 - SessionDurationTracker
 *
 * 核心职责：
 * - 追踪会话的总持续时间
 * - 支持暂停/恢复（不计入非活跃时间）
 * - 提供格式化的时间字符串
 */

type State = 'idle' | 'running' | 'paused' | 'stopped';

export class SessionDurationTracker {
  private state: State = 'idle';
  private startTime = 0;
  private pauseTime = 0;
  private accumulatedMs = 0; // 暂停期间积累的已计时时长

  start(): void {
    this.startTime = Date.now();
    this.accumulatedMs = 0;
    this.state = 'running';
  }

  stop(): void {
    if (this.state === 'running') {
      this.accumulatedMs += Date.now() - this.startTime;
    }
    this.state = 'stopped';
  }

  pause(): void {
    if (this.state !== 'running') return;
    this.accumulatedMs += Date.now() - this.startTime;
    this.pauseTime = Date.now();
    this.state = 'paused';
  }

  resume(): void {
    if (this.state !== 'paused') return;
    this.startTime = Date.now();
    this.state = 'running';
  }

  reset(): void {
    this.state = 'idle';
    this.startTime = 0;
    this.pauseTime = 0;
    this.accumulatedMs = 0;
  }

  isActive(): boolean {
    return this.state === 'running';
  }

  /**
   * 已流逝的活跃毫秒数（排除暂停时间）
   */
  elapsedMs(): number {
    if (this.state === 'idle') return 0;
    if (this.state === 'running') return this.accumulatedMs + (Date.now() - this.startTime);
    // stopped or paused: return accumulated
    return this.accumulatedMs;
  }

  /**
   * 返回格式化的时间字符串，如 "2m 35s" 或 "1h 5m"
   */
  formattedDuration(): string {
    return this.formatMs(this.elapsedMs());
  }

  formatMs(ms: number): string {
    const totalSeconds = Math.floor(ms / 1000);
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    if (hours > 0) {
      return `${hours}h ${minutes}m`;
    }
    if (minutes > 0) {
      return `${minutes}m ${seconds}s`;
    }
    return `${seconds}s`;
  }
}
