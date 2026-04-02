import { describe, it } from 'node:test';
import assert from 'node:assert';
import { PromiseUtils } from './promise_utils';

describe('PromiseUtils', () => {
  describe('delay', () => {
    it('should delay execution', async () => {
      const start = Date.now();
      await PromiseUtils.delay(50);
      const elapsed = Date.now() - start;
      assert.ok(elapsed >= 45);
    });
  });

  describe('timeout', () => {
    it('should resolve if promise completes in time', async () => {
      const promise = Promise.resolve(42);
      const result = await PromiseUtils.timeout(promise, 100);
      assert.strictEqual(result, 42);
    });

    it('should reject if promise times out', async () => {
      const promise = new Promise(resolve => setTimeout(() => resolve(42), 200));
      await assert.rejects(
        () => PromiseUtils.timeout(promise, 50),
        /Promise timeout/
      );
    });
  });

  describe('retry', () => {
    it('should succeed on first try', async () => {
      let attempts = 0;
      const fn = async () => {
        attempts++;
        return 'success';
      };
      const result = await PromiseUtils.retry(fn, 3, 10);
      assert.strictEqual(result, 'success');
      assert.strictEqual(attempts, 1);
    });

    it('should retry on failure', async () => {
      let attempts = 0;
      const fn = async () => {
        attempts++;
        if (attempts < 3) throw new Error('fail');
        return 'success';
      };
      const result = await PromiseUtils.retry(fn, 3, 10);
      assert.strictEqual(result, 'success');
      assert.strictEqual(attempts, 3);
    });

    it('should throw after max retries', async () => {
      const fn = async () => { throw new Error('always fail'); };
      await assert.rejects(
        () => PromiseUtils.retry(fn, 2, 10),
        /always fail/
      );
    });
  });

  describe('parallel', () => {
    it('should run promises in parallel', async () => {
      const promises = [
        Promise.resolve(1),
        Promise.resolve(2),
        Promise.resolve(3),
      ];
      const results = await PromiseUtils.parallel(promises);
      assert.deepStrictEqual(results, [1, 2, 3]);
    });
  });

  describe('sequence', () => {
    it('should run functions in sequence', async () => {
      const order: number[] = [];
      const fns = [
        async () => { order.push(1); return 1; },
        async () => { order.push(2); return 2; },
        async () => { order.push(3); return 3; },
      ];
      const results = await PromiseUtils.sequence(fns);
      assert.deepStrictEqual(results, [1, 2, 3]);
      assert.deepStrictEqual(order, [1, 2, 3]);
    });
  });

  describe('race', () => {
    it('should return first resolved promise', async () => {
      const promises = [
        PromiseUtils.delay(50).then(() => 'slow'),
        PromiseUtils.delay(10).then(() => 'fast'),
      ];
      const result = await PromiseUtils.race(promises);
      assert.strictEqual(result, 'fast');
    });
  });
});
