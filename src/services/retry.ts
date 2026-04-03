/**
 * 第3层：业务逻辑层 - 重试策略
 *
 * 核心职责：
 * - 失败重试
 * - 延迟策略
 * - 指数退避
 */

export type DelayStrategy = (attempt: number) => number;

export interface RetryOptions {
  maxAttempts: number;
  delay?: DelayStrategy;
}

export async function retry<T>(
  fn: () => Promise<T>,
  options: RetryOptions
): Promise<T> {
  let lastError: Error | undefined;

  for (let attempt = 0; attempt < options.maxAttempts; attempt++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error instanceof Error ? error : new Error(String(error));

      if (attempt < options.maxAttempts - 1 && options.delay) {
        const delayMs = options.delay(attempt);
        await new Promise(r => setTimeout(r, delayMs));
      }
    }
  }

  throw lastError;
}

export function exponentialBackoff(options: {
  base: number;
  max: number;
}): DelayStrategy {
  return (attempt: number) => {
    const delay = options.base * Math.pow(2, attempt);
    return Math.min(delay, options.max);
  };
}

export function fixedDelay(ms: number): DelayStrategy {
  return () => ms;
}

export function linearBackoff(options: {
  base: number;
  max: number;
}): DelayStrategy {
  return (attempt: number) => {
    const delay = options.base * (attempt + 1);
    return Math.min(delay, options.max);
  };
}
