import { describe, it } from 'node:test';
import assert from 'node:assert';
import { Retry } from './retry.js';

describe('Retry', () => {
  it('should succeed on first attempt', async () => {
    let attempts = 0;
    const result = await Retry.execute(async () => {
      attempts++;
      return 'success';
    });

    assert.strictEqual(result, 'success');
    assert.strictEqual(attempts, 1);
  });

  it('should retry on failure', async () => {
    let attempts = 0;
    const result = await Retry.execute(
      async () => {
        attempts++;
        if (attempts < 3) throw new Error('fail');
        return 'success';
      },
      { maxAttempts: 3, delay: 10 }
    );

    assert.strictEqual(result, 'success');
    assert.strictEqual(attempts, 3);
  });

  it('should throw after max attempts', async () => {
    let attempts = 0;
    await assert.rejects(
      async () => {
        await Retry.execute(
          async () => {
            attempts++;
            throw new Error('fail');
          },
          { maxAttempts: 3, delay: 10 }
        );
      },
      { message: 'fail' }
    );

    assert.strictEqual(attempts, 3);
  });

  it('should use exponential backoff', async () => {
    let attempts = 0;
    const delays: number[] = [];
    let lastTime = Date.now();

    await assert.rejects(
      async () => {
        await Retry.execute(
          async () => {
            attempts++;
            const now = Date.now();
            if (attempts > 1) delays.push(now - lastTime);
            lastTime = now;
            throw new Error('fail');
          },
          { maxAttempts: 3, delay: 10, exponential: true }
        );
      }
    );

    assert.strictEqual(attempts, 3);
    assert.ok(delays[1] > delays[0]);
  });

  it('should respect retry condition', async () => {
    let attempts = 0;
    await assert.rejects(
      async () => {
        await Retry.execute(
          async () => {
            attempts++;
            throw new Error('fatal');
          },
          {
            maxAttempts: 3,
            delay: 10,
            shouldRetry: (error) => error.message !== 'fatal'
          }
        );
      }
    );

    assert.strictEqual(attempts, 1);
  });
});
