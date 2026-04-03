/**
 * TDD: withRetry 测试
 *
 * 覆盖：
 * - getRetryDelay 指数退避 + 抖动计算
 * - getRetryDelay retryAfterSeconds 优先
 * - shouldRetryStatus 429/529/408/5xx 可重试，4xx 不可重试
 * - withRetry 成功直接返回
 * - withRetry 可重试错误自动重试直到成功
 * - withRetry 不可重试错误立即抛出
 * - withRetry onRetry 回调调用次数
 * - withRetry 超过 maxRetries 抛最后一个错误
 * - withRetry AbortSignal 中断
 * - withRetry 自定义 shouldRetry 覆盖默认逻辑
 */
import { describe, it, expect, vi } from 'vitest';
import { getRetryDelay, shouldRetryStatus, withRetry } from './with_retry';

describe('getRetryDelay', () => {
  it('returns retryAfterSeconds * 1000 when provided', () => {
    const delay = getRetryDelay(1, { retryAfterSeconds: 5 });
    expect(delay).toBe(5000);
  });

  it('first attempt delay is roughly 500ms base', () => {
    // attempt 1: base = 500 * 2^0 = 500, with up to 25% jitter -> 500..625
    const delay = getRetryDelay(1);
    expect(delay).toBeGreaterThanOrEqual(500);
    expect(delay).toBeLessThanOrEqual(625);
  });

  it('second attempt delay is roughly 1000ms base', () => {
    // attempt 2: base = 500 * 2^1 = 1000, jitter -> 1000..1250
    const delay = getRetryDelay(2);
    expect(delay).toBeGreaterThanOrEqual(1000);
    expect(delay).toBeLessThanOrEqual(1250);
  });

  it('delay is capped at maxDelayMs', () => {
    // attempt 100: huge exponent but capped at 1000ms
    const delay = getRetryDelay(100, { maxDelayMs: 1000 });
    expect(delay).toBeLessThanOrEqual(1250); // 1000 + 25% jitter
  });
});

describe('shouldRetryStatus', () => {
  it('429 Rate Limited is retryable', () => {
    expect(shouldRetryStatus(429)).toBe(true);
  });

  it('529 Overloaded is retryable', () => {
    expect(shouldRetryStatus(529)).toBe(true);
  });

  it('408 Request Timeout is retryable', () => {
    expect(shouldRetryStatus(408)).toBe(true);
  });

  it('500 Server Error is retryable', () => {
    expect(shouldRetryStatus(500)).toBe(true);
  });

  it('503 Service Unavailable is retryable', () => {
    expect(shouldRetryStatus(503)).toBe(true);
  });

  it('400 Bad Request is not retryable', () => {
    expect(shouldRetryStatus(400)).toBe(false);
  });

  it('401 Unauthorized is not retryable', () => {
    expect(shouldRetryStatus(401)).toBe(false);
  });

  it('404 Not Found is not retryable', () => {
    expect(shouldRetryStatus(404)).toBe(false);
  });
});

describe('withRetry', () => {
  it('returns result immediately on first success', async () => {
    const result = await withRetry(async () => 'ok');
    expect(result).toBe('ok');
  });

  it('retries retryable error and succeeds on second attempt', async () => {
    let calls = 0;
    const result = await withRetry(
      async () => {
        calls++;
        if (calls < 2) {
          const err: any = new Error('rate limited');
          err.status = 429;
          throw err;
        }
        return 'done';
      },
      { maxRetries: 3, baseDelayMs: 0 },
    );
    expect(result).toBe('done');
    expect(calls).toBe(2);
  });

  it('throws immediately for non-retryable error', async () => {
    let calls = 0;
    await expect(
      withRetry(
        async () => {
          calls++;
          const err: any = new Error('not found');
          err.status = 404;
          throw err;
        },
        { maxRetries: 5, baseDelayMs: 0 },
      ),
    ).rejects.toThrow('not found');
    expect(calls).toBe(1);
  });

  it('calls onRetry callback with attempt number', async () => {
    const retryCalls: number[] = [];
    let calls = 0;
    await withRetry(
      async () => {
        calls++;
        if (calls < 3) {
          const err: any = new Error('server error');
          err.status = 500;
          throw err;
        }
        return 'success';
      },
      {
        maxRetries: 5,
        baseDelayMs: 0,
        onRetry: (attempt) => retryCalls.push(attempt),
      },
    );
    expect(retryCalls).toEqual([1, 2]);
  });

  it('throws last error after exhausting maxRetries', async () => {
    await expect(
      withRetry(
        async () => {
          const err: any = new Error('always fail');
          err.status = 500;
          throw err;
        },
        { maxRetries: 2, baseDelayMs: 0 },
      ),
    ).rejects.toThrow('always fail');
  });

  it('AbortSignal cancels retry waiting', async () => {
    const controller = new AbortController();
    let calls = 0;

    const promise = withRetry(
      async () => {
        calls++;
        const err: any = new Error('server error');
        err.status = 500;
        throw err;
      },
      {
        maxRetries: 10,
        baseDelayMs: 100,
        signal: controller.signal,
      },
    );

    // Abort immediately
    controller.abort();

    await expect(promise).rejects.toThrow();
    // Should not have retried many times
    expect(calls).toBeLessThanOrEqual(2);
  });

  it('custom shouldRetry overrides default logic', async () => {
    let calls = 0;
    // Treat 404 as retryable via custom shouldRetry
    const result = await withRetry(
      async () => {
        calls++;
        if (calls < 2) {
          const err: any = new Error('not found');
          err.status = 404;
          throw err;
        }
        return 'custom-retry-success';
      },
      {
        maxRetries: 3,
        baseDelayMs: 0,
        shouldRetry: () => true,
      },
    );
    expect(result).toBe('custom-retry-success');
    expect(calls).toBe(2);
  });

  it('passes attempt number to operation', async () => {
    const attempts: number[] = [];
    await withRetry(
      async (attempt) => {
        attempts.push(attempt);
        if (attempt < 3) {
          const err: any = new Error('retry');
          err.status = 500;
          throw err;
        }
        return 'ok';
      },
      { maxRetries: 5, baseDelayMs: 0 },
    );
    expect(attempts).toEqual([1, 2, 3]);
  });
});
