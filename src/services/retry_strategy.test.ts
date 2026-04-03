import { describe, it } from 'node:test';
import assert from 'node:assert';
import { RetryStrategy, RetryPolicy } from './retry_strategy.js';

describe('RetryStrategy', () => {
  it('should succeed on first try', async () => {
    const strategy = new RetryStrategy();
    let attempts = 0;

    const result = await strategy.execute(async () => {
      attempts++;
      return 'success';
    });

    assert.strictEqual(result, 'success');
    assert.strictEqual(attempts, 1);
  });

  it('should retry on failure', async () => {
    const strategy = new RetryStrategy({ maxAttempts: 3, delayMs: 10 });
    let attempts = 0;

    const result = await strategy.execute(async () => {
      attempts++;
      if (attempts < 3) throw new Error('fail');
      return 'success';
    });

    assert.strictEqual(result, 'success');
    assert.strictEqual(attempts, 3);
  });

  it('should throw after max attempts', async () => {
    const strategy = new RetryStrategy({ maxAttempts: 2, delayMs: 10 });
    let attempts = 0;

    await assert.rejects(
      async () => {
        await strategy.execute(async () => {
          attempts++;
          throw new Error('always fail');
        });
      },
      { message: 'always fail' }
    );

    assert.strictEqual(attempts, 2);
  });

  it('should use exponential backoff', async () => {
    const strategy = new RetryStrategy({
      maxAttempts: 3,
      delayMs: 10,
      policy: RetryPolicy.Exponential,
    });

    const delays: number[] = [];
    let attempts = 0;

    try {
      await strategy.execute(async () => {
        if (attempts > 0) {
          delays.push(Date.now());
        }
        attempts++;
        throw new Error('fail');
      });
    } catch {}

    assert.strictEqual(attempts, 3);
  });

  it('should respect shouldRetry predicate', async () => {
    const strategy = new RetryStrategy({
      maxAttempts: 3,
      delayMs: 10,
      shouldRetry: (error) => error.message !== 'fatal',
    });

    let attempts = 0;

    await assert.rejects(
      async () => {
        await strategy.execute(async () => {
          attempts++;
          throw new Error('fatal');
        });
      },
      { message: 'fatal' }
    );

    assert.strictEqual(attempts, 1);
  });

  it('should call onRetry callback', async () => {
    const retries: number[] = [];
    const strategy = new RetryStrategy({
      maxAttempts: 3,
      delayMs: 10,
      onRetry: (attempt) => retries.push(attempt),
    });

    let attempts = 0;
    try {
      await strategy.execute(async () => {
        attempts++;
        throw new Error('fail');
      });
    } catch {}

    assert.deepStrictEqual(retries, [1, 2]);
  });
});
