export interface RetryOptions {
  maxAttempts?: number;
  delay?: number;
  exponential?: boolean;
  shouldRetry?: (error: Error) => boolean;
}

export class Retry {
  static async execute<T>(
    fn: () => Promise<T>,
    options: RetryOptions = {}
  ): Promise<T> {
    const { maxAttempts = 3, delay = 100, exponential = false, shouldRetry } = options;
    let lastError: Error;

    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
      try {
        return await fn();
      } catch (err) {
        lastError = err as Error;

        if (shouldRetry && !shouldRetry(lastError)) {
          throw lastError;
        }

        if (attempt < maxAttempts) {
          const waitTime = exponential ? delay * Math.pow(2, attempt - 1) : delay;
          await new Promise(resolve => setTimeout(resolve, waitTime));
        }
      }
    }

    throw lastError!;
  }
}
