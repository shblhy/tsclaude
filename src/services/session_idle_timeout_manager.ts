type Callback = () => void;

export class SessionIdleTimeoutManager {
  private _timeoutMs: number;
  private _idle = false;
  private _lastTouchAt = Date.now();
  private _idleCount = 0;
  private _idleCallbacks: Callback[] = [];
  private _resumeCallbacks: Callback[] = [];

  constructor(timeoutMs: number) {
    this._timeoutMs = timeoutMs;
  }

  get timeoutMs(): number {
    return this._timeoutMs;
  }

  get isIdle(): boolean {
    return this._idle;
  }

  get idleSinceMs(): number {
    return Date.now() - this._lastTouchAt;
  }

  get idleCount(): number {
    return this._idleCount;
  }

  touch(): void {
    const wasIdle = this._idle;
    this._idle = false;
    this._lastTouchAt = Date.now();
    if (wasIdle) {
      for (const cb of this._resumeCallbacks) cb();
    }
  }

  forceIdle(): void {
    if (!this._idle) {
      this._idle = true;
      this._idleCount++;
      for (const cb of this._idleCallbacks) cb();
    }
  }

  setTimeoutMs(ms: number): void {
    this._timeoutMs = ms;
  }

  onIdle(cb: Callback): void {
    this._idleCallbacks.push(cb);
  }

  onResume(cb: Callback): void {
    this._resumeCallbacks.push(cb);
  }
}
