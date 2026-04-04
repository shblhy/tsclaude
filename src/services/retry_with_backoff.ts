/**
 * retryWithBackoff - 指数退避重试
 *
 * 在操作失败时按指数退避策略自动重试。
 * 支持最大重试次数、延迟配置、重试回调和自定义重试条件。
 */

export interface RetryOptions {
  /** 最大尝试次数（含首次） */
  maxAttempts: number;
  /** 基础延迟毫秒数（实际延迟 = baseDelayMs * 2^attempt） */
  baseDelayMs: number;
  /** 每次重试前的回调（参数为当前尝试次数，1-based） */
  onRetry?: (attempt: number, error: unknown) => void;
  /** 判断是否应重试（默认总是重试） */
  shouldRetry?: (error: unknown) => boolean;
}

const delay = (ms: number) => new Promise<void>(r => setTimeout(r, ms));

export async function retryWithBackoff<T>(
  fn: () => Promise<T>,
  options: RetryOptions,
): Promise<T> {
  const { maxAttempts, baseDelayMs, onRetry, shouldRetry } = options;
  let lastError: unknown;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await fn();
    } catch (err) {
      lastError = err;
      if (attempt === maxAttempts) break;
      if (shouldRetry && !shouldRetry(err)) break;
      onRetry?.(attempt, err);
      if (baseDelayMs > 0) {
        await delay(baseDelayMs * Math.pow(2, attempt - 1));
      }
    }
  }

  throw lastError;
}
