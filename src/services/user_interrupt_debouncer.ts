/**
 * 第3层：业务逻辑层 - 用户中断防抖动处理器
 *
 * 处理 SIGINT（Ctrl+C）等中断信号的防抖动逻辑：
 * - 单次中断：在防抖窗口后触发 onSingleInterrupt（取消当前操作）
 * - 双击中断：在双击窗口内第二次中断触发 onDoubleInterrupt（强制退出）
 *
 * 对应 Claude Code 中的 interrupt_handler.ts 核心防抖逻辑。
 */

interface UserInterruptDebouncerOptions {
  /** 防抖窗口（ms），单次信号在此时间后触发，默认 200ms */
  debounceMs?: number;
  /** 双击窗口（ms），两次信号间隔小于此值视为双击，默认 500ms */
  doubleWindowMs?: number;
  /** 单次中断回调 */
  onSingleInterrupt: () => void;
  /** 双击中断回调 */
  onDoubleInterrupt: () => void;
}

export class UserInterruptDebouncer {
  private readonly debounceMs: number;
  private readonly doubleWindowMs: number;
  private readonly onSingle: () => void;
  private readonly onDouble: () => void;

  private debounceTimer: ReturnType<typeof setTimeout> | null = null;
  private lastSignalTime: number = 0;
  private pendingCount: number = 0;
  private _totalSignals: number = 0;
  private disposed: boolean = false;

  constructor(options: UserInterruptDebouncerOptions) {
    this.debounceMs = options.debounceMs ?? 200;
    this.doubleWindowMs = options.doubleWindowMs ?? 500;
    this.onSingle = options.onSingleInterrupt;
    this.onDouble = options.onDoubleInterrupt;
  }

  /** 接收中断信号 */
  signal(): void {
    if (this.disposed) return;

    this._totalSignals++;
    const now = Date.now();
    const timeSinceLast = now - this.lastSignalTime;

    if (timeSinceLast < this.doubleWindowMs) {
      this.pendingCount++;
    } else {
      this.pendingCount = 1;
    }
    this.lastSignalTime = now;

    // 取消之前的防抖定时器
    if (this.debounceTimer !== null) {
      clearTimeout(this.debounceTimer);
      this.debounceTimer = null;
    }

    const capturedCount = this.pendingCount;
    this.debounceTimer = setTimeout(() => {
      if (this.disposed) return;
      this.debounceTimer = null;
      if (capturedCount >= 2) {
        this.pendingCount = 0;
        this.onDouble();
      } else {
        this.onSingle();
      }
    }, this.debounceMs);
  }

  /** 总接收信号数 */
  get totalSignals(): number {
    return this._totalSignals;
  }

  /** 释放资源，取消所有定时器 */
  dispose(): void {
    this.disposed = true;
    if (this.debounceTimer !== null) {
      clearTimeout(this.debounceTimer);
      this.debounceTimer = null;
    }
  }
}
