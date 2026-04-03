import { describe, it } from 'node:test';
import * as assert from 'node:assert';
import { ErrorRecovery } from './error_recovery.js';

describe('ErrorRecovery', () => {
  it('should execute function successfully', async () => {
    const recovery = new ErrorRecovery();
    const result = await recovery.execute(async () => 'success');
    assert.strictEqual(result, 'success');
  });

  it('should retry on failure', async () => {
    const recovery = new ErrorRecovery({ maxRetries: 3, retryDelay: 10 });
    let attempts = 0;

    const result = await recovery.execute(async () => {
      attempts++;
      if (attempts < 3) throw new Error('Fail');
      return 'success';
    });

    assert.strictEqual(result, 'success');
    assert.strictEqual(attempts, 3);
  });

  it('should throw after max retries', async () => {
    const recovery = new ErrorRecovery({ maxRetries: 2, retryDelay: 10 });

    await assert.rejects(
      async () => recovery.execute(async () => { throw new Error('Always fail'); }),
      { message: 'Always fail' }
    );
  });

  it('should use fallback on error', async () => {
    const recovery = new ErrorRecovery({ maxRetries: 1, retryDelay: 10 });

    const result = await recovery.executeWithFallback(
      async () => { throw new Error('Fail'); },
      async () => 'fallback'
    );

    assert.strictEqual(result, 'fallback');
  });

  it('should track error history', async () => {
    const recovery = new ErrorRecovery({ maxRetries: 2, retryDelay: 10 });

    try {
      await recovery.execute(async () => { throw new Error('Test error'); });
    } catch {}

    const history = recovery.getErrorHistory();
    assert.ok(history.length > 0);
    assert.ok(history[0].message.includes('Test error'));
  });

  it('should apply exponential backoff', async () => {
    const recovery = new ErrorRecovery({
      maxRetries: 3,
      retryDelay: 10,
      exponentialBackoff: true
    });

    const start = Date.now();
    let attempts = 0;

    try {
      await recovery.execute(async () => {
        attempts++;
        throw new Error('Fail');
      });
    } catch {}

    const elapsed = Date.now() - start;
    assert.ok(elapsed >= 10); // 至少等待了初始延迟
    assert.strictEqual(attempts, 4); // 初始 + 3 次重试
  });

  it('should filter retryable errors', async () => {
    const recovery = new ErrorRecovery({
      maxRetries: 3,
      retryDelay: 10,
      shouldRetry: (err) => err.message !== 'Fatal'
    });

    await assert.rejects(
      async () => recovery.execute(async () => { throw new Error('Fatal'); }),
      { message: 'Fatal' }
    );
  });
});
