import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { CacheLruEviction } from './cache_lru_eviction.ts';

describe('CacheLruEviction', () => {
  it('stores and retrieves values', () => {
    const cache = new CacheLruEviction<string, number>(3);
    cache.set('a', 1);
    assert.equal(cache.get('a'), 1);
  });

  it('returns undefined for missing keys', () => {
    const cache = new CacheLruEviction<string, number>(3);
    assert.equal(cache.get('missing'), undefined);
  });

  it('evicts least recently used when full', () => {
    const cache = new CacheLruEviction<string, number>(2);
    cache.set('a', 1);
    cache.set('b', 2);
    cache.set('c', 3); // 'a' should be evicted
    assert.equal(cache.get('a'), undefined);
    assert.equal(cache.get('b'), 2);
    assert.equal(cache.get('c'), 3);
  });

  it('access updates recency', () => {
    const cache = new CacheLruEviction<string, number>(2);
    cache.set('a', 1);
    cache.set('b', 2);
    cache.get('a'); // 'a' is now most recently used
    cache.set('c', 3); // 'b' should be evicted
    assert.equal(cache.get('b'), undefined);
    assert.equal(cache.get('a'), 1);
  });

  it('has returns true for existing key', () => {
    const cache = new CacheLruEviction<string, number>(5);
    cache.set('x', 42);
    assert.equal(cache.has('x'), true);
    assert.equal(cache.has('y'), false);
  });

  it('delete removes a key', () => {
    const cache = new CacheLruEviction<string, number>(3);
    cache.set('a', 1);
    cache.delete('a');
    assert.equal(cache.get('a'), undefined);
  });

  it('size returns current item count', () => {
    const cache = new CacheLruEviction<string, number>(5);
    assert.equal(cache.size(), 0);
    cache.set('a', 1);
    cache.set('b', 2);
    assert.equal(cache.size(), 2);
  });

  it('clear removes all items', () => {
    const cache = new CacheLruEviction<string, number>(5);
    cache.set('a', 1);
    cache.set('b', 2);
    cache.clear();
    assert.equal(cache.size(), 0);
  });
});
