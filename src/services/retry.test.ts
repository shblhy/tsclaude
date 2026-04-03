import { describe, it } from 'node:test';
import assert from 'node:assert';
import { retry, exponentialBackoff, fixedDelay } from './retry.js';

describe('Retry', () => {
  it('should succeed on first try', async () => {
    let attempts = 0;

    const result = await retry(async () => {
      attempts++;
      return 'success';
    }, { maxAttempts: 3 });

    assert.strictEqual(result, 'success');
    assert.strictEqual(attempts, 1);
  });

  it('should retry on failure', async () => {
    let attempts = 0;

    const result = await retry(async () => {
      attempts++;
      if (attempts < 3) throw new Error('fail');
      return 'success';
    }, { maxAttempts: 3 });

    assert.strictEqual(result, 'success');
    assert.strictEqual(attempts, 3);
  });

  it('should throw after max attempts', async () => {
    let attempts = 0;

    try {
      await retry(async () => {
        attempts++;
        throw new Error('fail');
      }, { maxAttempts: 3 });
      assert.fail('Should throw');
    } catch (e: any) {
      assert.strictEqual(e.message, 'fail');
      assert.strictEqual(attempts, 3);
    }
  });

  it('should use exponential backoff', async () => {
    const delays: number[] = [];
    const strategy = exponentialBackoff({ base: 10, max: 100 });

    for (let i = 0; i < 5; i++) {
      delays.push(strategy(i));
    }

    assert.strictEqual(delays[0], 10);
    assert.strictEqual(delays[1], 20);
    assert.strictEqual(delays[2], 40);
    assert.strictEqual(delays[3], 80);
    assert.strictEqual(delays[4], 100);
  });

  it('should use fixed delay', async () => {
    const strategy = fixedDelay(50);

    assert.strictEqual(strategy(0), 50);
    assert.strictEqual(strategy(5), 50);
  });

  it('should support custom delay strategy', async () => {
    let attempts = 0;
    const delays: number[] = [];

    await retry(async () => {
      attempts++;
      if (attempts < 3) throw new Error('fail');
      return 'success';
    }, {
      maxAttempts: 3,
      delay: (attempt) => {
        const d = attempt * 10;
        delays.push(d);
        return d;
      },
    });

    assert.deepStrictEqual(delays, [0, 10]);
  });
});
