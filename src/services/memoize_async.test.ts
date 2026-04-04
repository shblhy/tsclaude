import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { memoizeAsync } from './memoize_async.ts';

describe('memoizeAsync', () => {
  it('returns result for the first call', async () => {
    let calls = 0;
    const fn = memoizeAsync(async (n: number) => { calls++; return n * 2; });
    assert.equal(await fn(5), 10);
    assert.equal(calls, 1);
  });

  it('returns cached result on subsequent calls', async () => {
    let calls = 0;
    const fn = memoizeAsync(async (n: number) => { calls++; return n * 2; });
    await fn(3);
    await fn(3);
    assert.equal(calls, 1);
  });

  it('caches separately for different arguments', async () => {
    let calls = 0;
    const fn = memoizeAsync(async (n: number) => { calls++; return n + 1; });
    assert.equal(await fn(1), 2);
    assert.equal(await fn(2), 3);
    assert.equal(calls, 2);
    await fn(1);
    await fn(2);
    assert.equal(calls, 2);
  });

  it('deduplicates concurrent calls for same key', async () => {
    let calls = 0;
    const fn = memoizeAsync(async (n: number) => {
      calls++;
      await new Promise(r => setTimeout(r, 10));
      return n;
    });
    const [r1, r2] = await Promise.all([fn(7), fn(7)]);
    assert.equal(r1, 7);
    assert.equal(r2, 7);
    assert.equal(calls, 1);
  });

  it('cache accepts string key resolver', async () => {
    let calls = 0;
    const fn = memoizeAsync(
      async (a: number, b: number) => { calls++; return a + b; },
      (a, b) => `${a}:${b}`,
    );
    assert.equal(await fn(1, 2), 3);
    assert.equal(await fn(1, 2), 3);
    assert.equal(calls, 1);
  });

  it('clears cache when requested', async () => {
    let calls = 0;
    const fn = memoizeAsync(async () => { calls++; return 'v'; });
    await fn();
    fn.clearCache();
    await fn();
    assert.equal(calls, 2);
  });
});
