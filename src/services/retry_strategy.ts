export enum RetryPolicy {
  Fixed = 'fixed',
  Exponential = 'exponential',
  Linear = 'linear',
}

export interface RetryOptions {
  maxAttempts?: number;
  delayMs?: number;
  policy?: RetryPolicy;
  shouldRetry?: (error: Error) => boolean;
  onRetry?: (attempt: number, error: Error) => void;
}

export class RetryStrategy {
  private maxAttempts: number;
  private delayMs: number;
  private policy: RetryPolicy;
  private shouldRetry: (error: Error) => boolean;
  private onRetry?: (attempt: number, error: Error) => void;

  constructor(options: RetryOptions = {}) {
    this.maxAttempts = options.maxAttempts ?? 3;
    this.delayMs = options.delayMs ?? 1000;
    this.policy = options.policy ?? RetryPolicy.Fixed;
    this.shouldRetry = options.shouldRetry ?? (() => true);
    this.onRetry = options.onRetry;
  }

  async execute<T>(fn: () => Promise<T>): Promise<T> {
    let lastError: Error | undefined;

    for (let attempt = 1; attempt <= this.maxAttempts; attempt++) {
      try {
        return await fn();
      } catch (error) {
        lastError = error as Error;

        if (attempt === this.maxAttempts || !this.shouldRetry(lastError)) {
          throw lastError;
        }

        this.onRetry?.(attempt, lastError);

        const delay = this.calculateDelay(attempt);
        await new Promise(resolve => setTimeout(resolve, delay));
      }
    }

    throw lastError!;
  }

  private calculateDelay(attempt: number): number {
    switch (this.policy) {
      case RetryPolicy.Exponential:
        return this.delayMs * Math.pow(2, attempt - 1);
      case RetryPolicy.Linear:
        return this.delayMs * attempt;
      case RetryPolicy.Fixed:
      default:
        return this.delayMs;
    }
  }
}
