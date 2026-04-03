import { describe, it } from 'node:test';
import assert from 'node:assert';
import { withTimeout, TimeoutError } from './timeout.js';

describe('Timeout', () => {
  it('should complete before timeout', async () => {
    const result = await withTimeout(
      async () => {
        await new Promise(r => setTimeout(r, 10));
        return 'done';
      },
      100
    );

    assert.strictEqual(result, 'done');
  });

  it('should throw on timeout', async () => {
    try {
      await withTimeout(
        async () => {
          await new Promise(r => setTimeout(r, 100));
          return 'done';
        },
        10
      );
      assert.fail('Should timeout');
    } catch (e) {
      assert.ok(e instanceof TimeoutError);
    }
  });

  it('should cancel operation on timeout', async () => {
    let cancelled = false;

    try {
      await withTimeout(
        async (signal) => {
          signal.addEventListener('abort', () => {
            cancelled = true;
          });
          await new Promise(r => setTimeout(r, 100));
        },
        10
      );
    } catch (e) {
      // Expected timeout
    }

    await new Promise(r => setTimeout(r, 20));
    assert.strictEqual(cancelled, true);
  });

  it('should support custom error message', async () => {
    try {
      await withTimeout(
        async () => {
          await new Promise(r => setTimeout(r, 100));
        },
        10,
        'Custom timeout message'
      );
      assert.fail('Should timeout');
    } catch (e: any) {
      assert.ok(e.message.includes('Custom timeout message'));
    }
  });
});
