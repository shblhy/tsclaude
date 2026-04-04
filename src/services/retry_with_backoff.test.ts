import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { retryWithBackoff } from './retry_with_backoff.ts';

describe('retryWithBackoff', () => {
  it('returns result on first success', async () => {
    const result = await retryWithBackoff(async () => 42, { maxAttempts: 3, baseDelayMs: 0 });
    assert.equal(result, 42);
  });

  it('retries on failure and succeeds', async () => {
    let attempts = 0;
    const result = await retryWithBackoff(async () => {
      attempts++;
      if (attempts < 3) throw new Error('transient');
      return 'ok';
    }, { maxAttempts: 5, baseDelayMs: 0 });
    assert.equal(result, 'ok');
    assert.equal(attempts, 3);
  });

  it('throws after maxAttempts exhausted', async () => {
    let attempts = 0;
    await assert.rejects(
      () => retryWithBackoff(async () => { attempts++; throw new Error('permanent'); },
        { maxAttempts: 3, baseDelayMs: 0 }),
      /permanent/,
    );
    assert.equal(attempts, 3);
  });

  it('calls onRetry callback on each retry', async () => {
    const retries: number[] = [];
    await assert.rejects(
      () => retryWithBackoff(async () => { throw new Error('err'); },
        { maxAttempts: 3, baseDelayMs: 0, onRetry: (attempt) => retries.push(attempt) }),
    );
    assert.deepEqual(retries, [1, 2]);
  });

  it('respects shouldRetry predicate', async () => {
    let attempts = 0;
    await assert.rejects(
      () => retryWithBackoff(async () => {
        attempts++;
        throw new Error('fatal');
      }, {
        maxAttempts: 5,
        baseDelayMs: 0,
        shouldRetry: (err) => (err as Error).message !== 'fatal',
      }),
      /fatal/,
    );
    assert.equal(attempts, 1);
  });
});
