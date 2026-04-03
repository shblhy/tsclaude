import { describe, it } from 'node:test';
import assert from 'node:assert';
import { IdempotencyGuard } from '../../src/infra/idempotency_guard.js';

describe('IdempotencyGuard', () => {
  it('should execute operation once', async () => {
    const guard = new IdempotencyGuard();
    let count = 0;

    const result1 = await guard.execute('key-1', async () => {
      count++;
      return 'result';
    });

    const result2 = await guard.execute('key-1', async () => {
      count++;
      return 'result';
    });

    assert.strictEqual(count, 1);
    assert.strictEqual(result1, 'result');
    assert.strictEqual(result2, 'result');
  });

  it('should execute different keys separately', async () => {
    const guard = new IdempotencyGuard();
    let count = 0;

    await guard.execute('key-1', async () => { count++; });
    await guard.execute('key-2', async () => { count++; });

    assert.strictEqual(count, 2);
  });

  it('should handle concurrent requests', async () => {
    const guard = new IdempotencyGuard();
    let count = 0;

    const promises = Array(5).fill(0).map(() =>
      guard.execute('key-1', async () => {
        await new Promise(resolve => setTimeout(resolve, 10));
        count++;
        return count;
      })
    );

    const results = await Promise.all(promises);
    assert.strictEqual(count, 1);
    assert.ok(results.every(r => r === 1));
  });

  it('should expire old entries', async () => {
    const guard = new IdempotencyGuard(50);
    let count = 0;

    await guard.execute('key-1', async () => { count++; });
    await new Promise(resolve => setTimeout(resolve, 60));
    await guard.execute('key-1', async () => { count++; });

    assert.strictEqual(count, 2);
  });
});
