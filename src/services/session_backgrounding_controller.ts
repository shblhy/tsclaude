export enum BackgroundState {
  FOREGROUND = 'FOREGROUND',
  BACKGROUNDED = 'BACKGROUNDED',
}

export class SessionBackgroundingController {
  private _state: BackgroundState = BackgroundState.FOREGROUND
  private _backgroundCount = 0
  private _backgroundedAt: number | null = null
  private _onBackgroundCb: (() => void) | null = null
  private _onResumeCb: (() => void) | null = null

  state(): BackgroundState {
    return this._state
  }

  isBackgrounded(): boolean {
    return this._state === BackgroundState.BACKGROUNDED
  }

  background(): void {
    if (this._state === BackgroundState.BACKGROUNDED) return
    this._state = BackgroundState.BACKGROUNDED
    this._backgroundCount++
    this._backgroundedAt = Date.now()
    this._onBackgroundCb?.()
  }

  resume(): void {
    if (this._state === BackgroundState.FOREGROUND) return
    this._state = BackgroundState.FOREGROUND
    this._backgroundedAt = null
    this._onResumeCb?.()
  }

  backgroundCount(): number {
    return this._backgroundCount
  }

  backgroundDurationMs(): number {
    if (this._backgroundedAt === null) return 0
    return Date.now() - this._backgroundedAt
  }

  onBackground(cb: () => void): void {
    this._onBackgroundCb = cb
  }

  onResume(cb: () => void): void {
    this._onResumeCb = cb
  }
}
