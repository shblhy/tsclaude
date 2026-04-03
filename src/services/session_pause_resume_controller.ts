export type SessionState = "running" | "paused";

export class SessionPauseResumeController {
  private _state: SessionState = "running";
  private _pauseReason: string | null = null;
  private _pauseCount = 0;
  private _lastPausedAt: Date | null = null;
  // Resolvers waiting for resume
  private _waiters: Array<() => void> = [];

  get state(): SessionState {
    return this._state;
  }

  get pauseReason(): string | null {
    return this._pauseReason;
  }

  get pauseCount(): number {
    return this._pauseCount;
  }

  get lastPausedAt(): Date | null {
    return this._lastPausedAt;
  }

  isPaused(): boolean {
    return this._state === "paused";
  }

  isRunning(): boolean {
    return this._state === "running";
  }

  pause(reason?: string): void {
    if (this._state === "paused") return;
    this._state = "paused";
    this._pauseReason = reason ?? null;
    this._pauseCount++;
    this._lastPausedAt = new Date();
  }

  resume(): void {
    if (this._state === "running") return;
    this._state = "running";
    this._pauseReason = null;
    const waiters = this._waiters.splice(0);
    for (const resolve of waiters) resolve();
  }

  async waitWhilePaused(): Promise<void> {
    if (this._state === "running") return;
    return new Promise<void>((resolve) => {
      this._waiters.push(resolve);
    });
  }
}
