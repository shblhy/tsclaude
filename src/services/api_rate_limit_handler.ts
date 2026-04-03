interface Options {
  baseDelayMs?: number;
  maxDelayMs?: number;
  maxAttempts?: number;
}

export class ApiRateLimitHandler {
  private limited = false;
  private retryAfter: number | null = null;
  private attempts = 0;
  private readonly baseDelayMs: number;
  private readonly maxDelayMs: number;
  private readonly maxAttempts: number;

  constructor(options: Options = {}) {
    this.baseDelayMs = options.baseDelayMs ?? 1000;
    this.maxDelayMs = options.maxDelayMs ?? 60000;
    this.maxAttempts = options.maxAttempts ?? 10;
  }

  handleResponse(status: number, headers: Record<string, string>): void {
    if (status === 429) {
      this.limited = true;
      this.attempts++;
      this.retryAfter = this.parseRetryAfter(headers);
    } else {
      this.limited = false;
      this.retryAfter = null;
      this.attempts = 0;
    }
  }

  private parseRetryAfter(headers: Record<string, string>): number | null {
    const raw = headers["retry-after"] ?? headers["x-ratelimit-reset-requests"];
    if (!raw) return null;
    const numeric = raw.replace(/[^0-9]/g, "");
    const parsed = parseInt(numeric, 10);
    return isNaN(parsed) ? null : parsed;
  }

  isRateLimited(): boolean {
    return this.limited;
  }

  retryAfterSeconds(): number | null {
    return this.retryAfter;
  }

  attemptCount(): number {
    return this.attempts;
  }

  backoffMs(): number {
    const delay = this.baseDelayMs * Math.pow(2, this.attempts - 1);
    return Math.min(delay, this.maxDelayMs);
  }

  shouldRetry(): boolean {
    return this.attempts < this.maxAttempts;
  }

  reset(): void {
    this.limited = false;
    this.retryAfter = null;
    this.attempts = 0;
  }
}
