/**
 * InterruptHandler - Ctrl+C 中断信号处理器
 *
 * 对应 Claude Code SIGINT 处理逻辑：
 * 单次中断当前操作，双次退出程序
 */

type InterruptHandlerOptions = {
  doublePressDurationMs: number;
};

export class InterruptHandler {
  private _interrupted = false;
  private _pressCount = 0;
  private _lastPressTime: number | null = null;
  private _doubleDetected = false;
  private readonly _doublePressDurationMs: number;
  private readonly _interruptCallbacks: (() => void)[] = [];
  private readonly _doublePressCallbacks: (() => void)[] = [];

  constructor(opts: InterruptHandlerOptions = { doublePressDurationMs: 1000 }) {
    this._doublePressDurationMs = opts.doublePressDurationMs;
  }

  handleSignal(): void {
    const now = Date.now();
    const isDouble =
      this._lastPressTime !== null &&
      now - this._lastPressTime <= this._doublePressDurationMs;

    this._interrupted = true;
    this._pressCount++;
    this._lastPressTime = now;

    if (isDouble) {
      this._doubleDetected = true;
      for (const cb of this._doublePressCallbacks) cb();
    } else {
      this._doubleDetected = false;
      for (const cb of this._interruptCallbacks) cb();
    }
  }

  isInterrupted(): boolean {
    return this._interrupted;
  }

  isDoublePress(): boolean {
    return this._doubleDetected;
  }

  pressCount(): number {
    return this._pressCount;
  }

  lastPressTime(): number | null {
    return this._lastPressTime;
  }

  reset(): void {
    this._interrupted = false;
    this._pressCount = 0;
    this._lastPressTime = null;
    this._doubleDetected = false;
  }

  onInterrupt(cb: () => void): void {
    this._interruptCallbacks.push(cb);
  }

  onDoublePress(cb: () => void): void {
    this._doublePressCallbacks.push(cb);
  }
}
