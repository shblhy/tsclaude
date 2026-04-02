/**
 * 第3层：服务层 - API 重试机制
 *
 * 对应 Claude Code 的 withRetry.ts
 *
 * 核心职责：
 * - 指数退避 + 随机抖动的延迟计算
 * - HTTP 状态码分类（可重试 vs 不可重试）
 * - 支持 AbortSignal 的可中止重试
 * - 自定义重试判定和回调
 */

const DEFAULT_MAX_RETRIES = 10;
const DEFAULT_BASE_DELAY_MS = 500;
const DEFAULT_MAX_DELAY_MS = 32000;

export interface RetryOptions {
  /** 最大重试次数（默认 10） */
  maxRetries?: number;
  /** 基础延迟毫秒数（默认 500） */
  baseDelayMs?: number;
  /** 最大延迟毫秒数（默认 32000） */
  maxDelayMs?: number;
  /** AbortSignal 用于取消重试 */
  signal?: AbortSignal;
  /** 重试前回调 */
  onRetry?: (attempt: number, error: unknown) => void;
  /** 自定义重试判定（覆盖默认逻辑） */
  shouldRetry?: (error: unknown) => boolean;
}

/**
 * 计算第 attempt 次重试的延迟（指数退避 + 25% 随机抖动）
 */
export function getRetryDelay(
  attempt: number,
  opts?: { maxDelayMs?: number; retryAfterSeconds?: number },
): number {
  // 如果有 retry-after 指令，直接使用
  if (opts?.retryAfterSeconds !== undefined) {
    return opts.retryAfterSeconds * 1000;
  }

  const maxDelay = opts?.maxDelayMs ?? DEFAULT_MAX_DELAY_MS;
  const baseDelay = Math.min(
    DEFAULT_BASE_DELAY_MS * Math.pow(2, attempt - 1),
    maxDelay,
  );
  const jitter = Math.random() * 0.25 * baseDelay;
  return baseDelay + jitter;
}

/**
 * 根据 HTTP 状态码判断是否应该重试
 */
export function shouldRetryStatus(status: number): boolean {
  // 429 Rate Limited
  if (status === 429) return true;
  // 529 Overloaded
  if (status === 529) return true;
  // 408 Request Timeout
  if (status === 408) return true;
  // 409 Lock Timeout
  if (status === 409) return true;
  // 5xx Server Errors
  if (status >= 500) return true;
  return false;
}

/**
 * 带自动重试的异步操作包装器
 *
 * 对可重试的错误（429/529/5xx）自动重试，使用指数退避+抖动。
 * 不可重试的错误（400/401/403/404 等）立即抛出。
 * 支持 AbortSignal 在等待期间取消。
 */
export async function withRetry<T>(
  operation: (attempt: number) => Promise<T>,
  options?: RetryOptions,
): Promise<T> {
  const maxRetries = options?.maxRetries ?? DEFAULT_MAX_RETRIES;
  const baseDelayMs = options?.baseDelayMs ?? DEFAULT_BASE_DELAY_MS;
  const maxDelayMs = options?.maxDelayMs ?? DEFAULT_MAX_DELAY_MS;

  let lastError: unknown;

  for (let attempt = 1; attempt <= maxRetries + 1; attempt++) {
    if (options?.signal?.aborted) {
      throw new Error('aborted');
    }

    try {
      return await operation(attempt);
    } catch (error) {
      lastError = error;

      // 最后一次尝试，直接抛出
      if (attempt > maxRetries) {
        throw error;
      }

      // 判断是否可重试
      const canRetry = options?.shouldRetry
        ? options.shouldRetry(error)
        : isRetryableError(error);

      if (!canRetry) {
        throw error;
      }

      // 回调
      options?.onRetry?.(attempt, error);

      // 计算延迟
      const baseDelay = Math.min(
        baseDelayMs * Math.pow(2, attempt - 1),
        maxDelayMs,
      );
      const jitter = Math.random() * 0.25 * baseDelay;
      const delayMs = baseDelay + jitter;

      // 等待（支持 abort）
      await abortableSleep(delayMs, options?.signal);
    }
  }

  throw lastError;
}

/**
 * 判断错误是否可重试（基于 status 属性）
 */
function isRetryableError(error: unknown): boolean {
  const status = (error as any)?.status ?? (error as any)?.statusCode;
  if (typeof status === 'number') {
    return shouldRetryStatus(status);
  }
  // 没有 status 的错误默认不重试
  return false;
}

/**
 * 支持 AbortSignal 的 sleep
 */
function abortableSleep(ms: number, signal?: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(new Error('aborted'));
      return;
    }

    const timer = setTimeout(() => {
      signal?.removeEventListener('abort', onAbort);
      resolve();
    }, ms);

    function onAbort() {
      clearTimeout(timer);
      reject(new Error('aborted'));
    }

    signal?.addEventListener('abort', onAbort, { once: true });
  });
}
