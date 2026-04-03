type ErrorCategory = 'rate-limit' | 'server-error' | 'auth-error' | 'client-error' | 'unknown';

const RETRYABLE = new Set([429, 500, 502, 503, 504]);

export class ApiErrorRetryClassifier {
  isRetryable(status: number): boolean {
    return RETRYABLE.has(status);
  }

  getRetryDelay(status: number, attempt: number): number {
    if (!this.isRetryable(status)) return 0;
    return Math.min(1000 * Math.pow(2, attempt - 1), 30000);
  }

  getMaxAttempts(status: number): number {
    if (!this.isRetryable(status)) return 1;
    if (status === 429) return 5;
    return 3;
  }

  classifyError(status: number): ErrorCategory {
    if (status === 429) return 'rate-limit';
    if (status === 401 || status === 403) return 'auth-error';
    if (status >= 500) return 'server-error';
    if (status >= 400) return 'client-error';
    return 'unknown';
  }
}
