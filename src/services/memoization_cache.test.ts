/**
 * MemoizationCache 单元测试
 */

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { memoize, memoizeAsync } from './memoization_cache.js';

describe('memoize', () => {
  it('第一次调用执行原函数', () => {
    let calls = 0;
    const fn = memoize((x: number) => { calls++; return x * 2; });
    assert.equal(fn(5), 10);
    assert.equal(calls, 1);
  });

  it('相同参数第二次调用使用缓存', () => {
    let calls = 0;
    const fn = memoize((x: number) => { calls++; return x * 2; });
    fn(5);
    fn(5);
    assert.equal(calls, 1);
  });

  it('不同参数各自计算', () => {
    let calls = 0;
    const fn = memoize((x: number) => { calls++; return x * 2; });
    fn(1);
    fn(2);
    fn(3);
    assert.equal(calls, 3);
  });

  it('多参数函数正确缓存', () => {
    let calls = 0;
    const fn = memoize((a: number, b: number) => { calls++; return a + b; });
    fn(1, 2);
    fn(1, 2);
    fn(2, 1);
    assert.equal(calls, 2);
    assert.equal(fn(1, 2), 3);
  });

  it('cache 属性可访问缓存大小', () => {
    const fn = memoize((x: number) => x * 2);
    fn(1);
    fn(2);
    assert.equal(fn.cache.size, 2);
  });

  it('clearCache 清空缓存', () => {
    let calls = 0;
    const fn = memoize((x: number) => { calls++; return x; });
    fn(1);
    fn.clearCache();
    fn(1);
    assert.equal(calls, 2);
  });
});

describe('memoizeAsync', () => {
  it('异步函数的缓存', async () => {
    let calls = 0;
    const fn = memoizeAsync(async (x: number) => { calls++; return x * 3; });
    const r1 = await fn(4);
    const r2 = await fn(4);
    assert.equal(r1, 12);
    assert.equal(r2, 12);
    assert.equal(calls, 1);
  });

  it('并发相同参数只执行一次', async () => {
    let calls = 0;
    const fn = memoizeAsync(async (x: number) => {
      calls++;
      await new Promise(r => setTimeout(r, 10));
      return x;
    });
    const [r1, r2] = await Promise.all([fn(7), fn(7)]);
    assert.equal(r1, 7);
    assert.equal(r2, 7);
    assert.equal(calls, 1);
  });
});
