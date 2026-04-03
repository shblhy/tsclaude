/**
 * ErrorRecovery - 错误恢复机制
 *
 * 对应 Claude Code 的错误处理和重试逻辑
 * 提供自动重试、回退和错误追踪功能
 */

export interface ErrorRecoveryOptions {
  maxRetries?: number;
  retryDelay?: number;
  exponentialBackoff?: boolean;
  shouldRetry?: (error: Error) => boolean;
}

export interface ErrorRecord {
  message: string;
  timestamp: number;
  attempts: number;
}

export class ErrorRecovery {
  private options: Required<ErrorRecoveryOptions>;
  private errorHistory: ErrorRecord[] = [];

  constructor(options: ErrorRecoveryOptions = {}) {
    this.options = {
      maxRetries: 3,
      retryDelay: 1000,
      exponentialBackoff: false,
      shouldRetry: () => true,
      ...options
    };
  }

  /**
   * 执行函数，失败时自动重试
   */
  async execute<T>(fn: () => Promise<T>): Promise<T> {
    let lastError: Error | undefined;
    let attempts = 0;

    while (attempts <= this.options.maxRetries) {
      try {
        return await fn();
      } catch (err) {
        lastError = err as Error;
        attempts++;

        if (attempts > this.options.maxRetries || !this.options.shouldRetry(lastError)) {
          this.recordError(lastError, attempts);
          throw lastError;
        }

        await this.delay(attempts);
      }
    }

    throw lastError!;
  }

  /**
   * 执行函数，失败时使用回退方案
   */
  async executeWithFallback<T>(
    fn: () => Promise<T>,
    fallback: () => Promise<T>
  ): Promise<T> {
    try {
      return await this.execute(fn);
    } catch {
      return await fallback();
    }
  }

  /**
   * 获取错误历史
   */
  getErrorHistory(): ErrorRecord[] {
    return [...this.errorHistory];
  }

  /**
   * 清空错误历史
   */
  clearHistory(): void {
    this.errorHistory = [];
  }

  /**
   * 记录错误
   */
  private recordError(error: Error, attempts: number): void {
    this.errorHistory.push({
      message: error.message,
      timestamp: Date.now(),
      attempts
    });
  }

  /**
   * 延迟执行
   */
  private async delay(attempt: number): Promise<void> {
    const delay = this.options.exponentialBackoff
      ? this.options.retryDelay * Math.pow(2, attempt - 1)
      : this.options.retryDelay;

    await new Promise(resolve => setTimeout(resolve, delay));
  }
}
