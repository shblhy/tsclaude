interface ReconnectorOptions {
  maxAttempts: number;
  baseDelayMs: number;
  maxDelayMs?: number;
}

export class ApiStreamReconnector {
  private _attemptCount = 0;
  private _lastError: Error | undefined;
  private readonly maxAttempts: number;
  private readonly baseDelayMs: number;
  private readonly maxDelayMs: number;

  constructor(options: ReconnectorOptions) {
    this.maxAttempts = options.maxAttempts;
    this.baseDelayMs = options.baseDelayMs;
    this.maxDelayMs = options.maxDelayMs ?? Infinity;
  }

  get attemptCount(): number {
    return this._attemptCount;
  }

  get lastError(): Error | undefined {
    return this._lastError;
  }

  get isExhausted(): boolean {
    return this._attemptCount >= this.maxAttempts;
  }

  shouldReconnect(): boolean {
    return this._attemptCount < this.maxAttempts;
  }

  recordAttempt(error?: Error): void {
    this._attemptCount++;
    if (error !== undefined) this._lastError = error;
  }

  nextDelayMs(): number {
    const delay = this.baseDelayMs * Math.pow(2, this._attemptCount);
    return Math.min(delay, this.maxDelayMs);
  }

  reset(): void {
    this._attemptCount = 0;
    this._lastError = undefined;
  }
}
