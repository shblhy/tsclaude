/**
 * 第2层：UI 层 - 终端进度指示器
 *
 * 为长时间操作提供视觉反馈：
 * - Spinner 旋转动画（dots/line/arrow 样式）
 * - 进度条
 * - 耗时计时
 * - 状态管理（start/stop/succeed/fail）
 * - 格式化工具（时间、百分比）
 */

export type SpinnerStyle = 'dots' | 'line' | 'arrow';

const FRAMES: Record<SpinnerStyle, string[]> = {
  dots:  ['⠋', '⠙', '⠹', '⠸', '⠼', '⠴', '⠦', '⠧', '⠇', '⠏'],
  line:  ['-', '\\', '|', '/'],
  arrow: ['←', '↖', '↑', '↗', '→', '↘', '↓', '↙'],
};

const RESET = '\x1b[0m';
const GREEN = '\x1b[32m';
const RED   = '\x1b[31m';
const CYAN  = '\x1b[36m';
const DIM   = '\x1b[2m';

export interface ProgressOptions {
  style?: SpinnerStyle;
  message?: string;
  showElapsed?: boolean;
}

export class ProgressIndicator {
  private style: SpinnerStyle;
  private message: string;
  private showElapsed: boolean;
  private frameIndex = 0;
  private startTime: number;
  private _isRunning = false;
  private timer?: ReturnType<typeof setInterval>;

  constructor(options: ProgressOptions = {}) {
    this.style = options.style ?? 'dots';
    this.message = options.message ?? '';
    this.showElapsed = options.showElapsed ?? false;
    this.startTime = Date.now();
  }

  /** 获取当前帧 */
  getFrame(): string {
    const frames = FRAMES[this.style];
    return frames[this.frameIndex % frames.length];
  }

  /** 前进一帧 */
  advance(): void {
    this.frameIndex++;
  }

  /** 设置消息 */
  setMessage(msg: string): void {
    this.message = msg;
  }

  /** 渲染当前状态（不写入终端） */
  render(): string {
    const frame = this.getFrame();
    const parts = [`${CYAN}${frame}${RESET}`];
    if (this.message) parts.push(this.message);
    if (this.showElapsed) {
      parts.push(`${DIM}${ProgressIndicator.formatDuration(this.getElapsed())}${RESET}`);
    }
    return parts.join(' ');
  }

  /** 获取经过时间（毫秒） */
  getElapsed(): number {
    return Date.now() - this.startTime;
  }

  get isRunning(): boolean {
    return this._isRunning;
  }

  /** 启动 spinner（定期刷新终端） */
  start(): void {
    this._isRunning = true;
    this.startTime = Date.now();
    this.timer = setInterval(() => {
      this.advance();
      process.stderr.write(`\r${this.render()}`);
    }, 80);
  }

  /** 停止 */
  stop(): void {
    this._isRunning = false;
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = undefined;
    }
    process.stderr.write('\r\x1b[K'); // 清除行
  }

  /** 成功停止 */
  succeed(msg?: string): void {
    this.stop();
    const text = msg ?? this.message ?? '完成';
    process.stderr.write(`\r${GREEN}✓${RESET} ${text}\n`);
  }

  /** 失败停止 */
  fail(msg?: string): void {
    this.stop();
    const text = msg ?? this.message ?? '失败';
    process.stderr.write(`\r${RED}✗${RESET} ${text}\n`);
  }

  // ── 静态工具方法 ──

  /** 生成文本进度条 */
  static progressBar(current: number, total: number, width: number = 20): string {
    const ratio = total > 0 ? Math.min(current / total, 1) : 0;
    const filled = Math.round(ratio * width);
    const empty = width - filled;
    return `${GREEN}${'█'.repeat(filled)}${DIM}${'░'.repeat(empty)}${RESET}`;
  }

  /** 格式化持续时间 */
  static formatDuration(ms: number): string {
    if (ms < 60000) {
      return `${(ms / 1000).toFixed(1)}s`;
    }
    const totalSeconds = Math.floor(ms / 1000);
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    if (hours > 0) return `${hours}h ${minutes}m`;
    return `${minutes}m ${seconds}s`;
  }

  /** 格式化百分比 */
  static formatPercent(current: number, total: number): string {
    if (total === 0) return '0%';
    return `${Math.round((current / total) * 100)}%`;
  }
}
