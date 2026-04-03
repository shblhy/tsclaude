import { describe, it } from 'node:test';
import assert from 'node:assert';
import { Mutex } from './mutex.js';

describe('Mutex', () => {
  it('should lock and unlock', async () => {
    const mutex = new Mutex();
    assert.strictEqual(mutex.isLocked(), false);
    await mutex.lock();
    assert.strictEqual(mutex.isLocked(), true);
    mutex.unlock();
    assert.strictEqual(mutex.isLocked(), false);
  });

  it('should ensure mutual exclusion', async () => {
    const mutex = new Mutex();
    const results: number[] = [];

    const task = async (id: number) => {
      await mutex.lock();
      results.push(id);
      await new Promise(resolve => setTimeout(resolve, 10));
      results.push(id);
      mutex.unlock();
    };

    await Promise.all([task(1), task(2)]);
    assert.deepStrictEqual(results, [1, 1, 2, 2]);
  });

  it('should run function exclusively', async () => {
    const mutex = new Mutex();
    const result = await mutex.runExclusive(async () => {
      return 42;
    });
    assert.strictEqual(result, 42);
    assert.strictEqual(mutex.isLocked(), false);
  });

  it('should try to acquire lock', async () => {
    const mutex = new Mutex();
    assert.strictEqual(await mutex.tryLock(), true);
    assert.strictEqual(await mutex.tryLock(), false);
    mutex.unlock();
    assert.strictEqual(await mutex.tryLock(), true);
  });
});
