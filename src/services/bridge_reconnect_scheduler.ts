interface ReconnectOptions {
  maxAttempts?: number;
  baseDelay?: number;
  maxDelay?: number;
}

export class BridgeReconnectScheduler {
  private attempt = 0;
  private readonly maxAttempts: number;
  private readonly baseDelay: number;
  private readonly maxDelay: number;

  constructor(options: ReconnectOptions = {}) {
    this.maxAttempts = options.maxAttempts ?? 10;
    this.baseDelay = options.baseDelay ?? 1000;
    this.maxDelay = options.maxDelay ?? 60000;
  }

  getDelay(attempt: number): number {
    const exponential = this.baseDelay * Math.pow(2, attempt);
    const jitter = Math.random() * 1000;
    return Math.min(exponential + jitter, this.maxDelay + jitter);
  }

  shouldReconnect(attempt: number): boolean {
    return attempt < this.maxAttempts;
  }

  reset(): void {
    this.attempt = 0;
  }

  incrementAttempt(): void {
    this.attempt++;
  }

  getAttempt(): number {
    return this.attempt;
  }
}
