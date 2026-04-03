/**
 * LruCacheEnhanced 单元测试
 */

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { LruCacheEnhanced } from './lru_cache_enhanced.js';

describe('LruCacheEnhanced', () => {
  it('set 和 get 基本操作', () => {
    const cache = new LruCacheEnhanced<string, number>(3);
    cache.set('a', 1);
    cache.set('b', 2);
    assert.equal(cache.get('a'), 1);
    assert.equal(cache.get('b'), 2);
  });

  it('超过容量时淘汰最久未使用的条目', () => {
    const cache = new LruCacheEnhanced<string, number>(3);
    cache.set('a', 1);
    cache.set('b', 2);
    cache.set('c', 3);
    cache.get('a'); // 访问 a，使 b 成为 LRU
    cache.set('d', 4); // 淘汰 b
    assert.equal(cache.has('b'), false);
    assert.equal(cache.has('a'), true);
    assert.equal(cache.has('d'), true);
  });

  it('has 方法检查 key 是否存在', () => {
    const cache = new LruCacheEnhanced<string, number>(3);
    cache.set('x', 10);
    assert.equal(cache.has('x'), true);
    assert.equal(cache.has('y'), false);
  });

  it('delete 删除指定 key', () => {
    const cache = new LruCacheEnhanced<string, number>(3);
    cache.set('a', 1);
    cache.delete('a');
    assert.equal(cache.has('a'), false);
  });

  it('size 返回当前缓存大小', () => {
    const cache = new LruCacheEnhanced<string, number>(5);
    cache.set('a', 1);
    cache.set('b', 2);
    assert.equal(cache.size, 2);
  });

  it('clear 清空所有条目', () => {
    const cache = new LruCacheEnhanced<string, number>(3);
    cache.set('a', 1);
    cache.set('b', 2);
    cache.clear();
    assert.equal(cache.size, 0);
  });

  it('keys 返回所有 key（从最旧到最新）', () => {
    const cache = new LruCacheEnhanced<string, number>(3);
    cache.set('a', 1);
    cache.set('b', 2);
    cache.set('c', 3);
    const keys = cache.keys();
    assert.equal(keys.length, 3);
    assert.ok(keys.includes('a'));
    assert.ok(keys.includes('c'));
  });

  it('TTL 过期后 get 返回 undefined', async () => {
    const cache = new LruCacheEnhanced<string, number>(3, { ttlMs: 50 });
    cache.set('temp', 42);
    assert.equal(cache.get('temp'), 42);
    await new Promise(r => setTimeout(r, 60));
    assert.equal(cache.get('temp'), undefined);
  });

  it('getOrSet 不存在时调用 factory 设置并返回', () => {
    const cache = new LruCacheEnhanced<string, number>(3);
    const result = cache.getOrSet('x', () => 99);
    assert.equal(result, 99);
    assert.equal(cache.get('x'), 99);
  });

  it('getOrSet 存在时直接返回缓存值', () => {
    const cache = new LruCacheEnhanced<string, number>(3);
    cache.set('x', 10);
    let called = false;
    const result = cache.getOrSet('x', () => { called = true; return 99; });
    assert.equal(result, 10);
    assert.equal(called, false);
  });
});
