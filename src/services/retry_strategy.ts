export class RetryStrategy {
  constructor(
    private readonly baseDelay = 1000,
    private readonly maxDelay = 30000,
    private readonly maxAttempts = 5
  ) {}

  getDelay(attempt: number): number {
    const delay = this.baseDelay * Math.pow(2, attempt);
    return Math.min(delay, this.maxDelay);
  }

  isRetryable(error: { status?: number }): boolean {
    if (!error.status) return false;
    return error.status === 429 || error.status >= 500;
  }

  shouldRetry(attempt: number): boolean {
    return attempt < this.maxAttempts;
  }
}
