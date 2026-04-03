import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { LRUCache } from './lru_cache.ts';

describe('LRUCache', () => {
  it('stores and retrieves values', () => {
    const cache = new LRUCache<string, number>(3);
    cache.set('a', 1);
    assert.equal(cache.get('a'), 1);
  });

  it('returns undefined for missing keys', () => {
    const cache = new LRUCache<string, number>(3);
    assert.equal(cache.get('x'), undefined);
  });

  it('evicts least recently used when full', () => {
    const cache = new LRUCache<string, number>(3);
    cache.set('a', 1);
    cache.set('b', 2);
    cache.set('c', 3);
    cache.set('d', 4); // 'a' should be evicted
    assert.equal(cache.has('a'), false);
    assert.equal(cache.get('d'), 4);
  });

  it('updating access order prevents eviction', () => {
    const cache = new LRUCache<string, number>(3);
    cache.set('a', 1);
    cache.set('b', 2);
    cache.set('c', 3);
    cache.get('a'); // access 'a', making 'b' the LRU
    cache.set('d', 4); // 'b' should be evicted
    assert.equal(cache.has('b'), false);
    assert.equal(cache.has('a'), true);
  });

  it('size reflects current entries', () => {
    const cache = new LRUCache<string, number>(5);
    cache.set('x', 10);
    cache.set('y', 20);
    assert.equal(cache.size, 2);
  });

  it('delete removes a key', () => {
    const cache = new LRUCache<string, number>(3);
    cache.set('k', 42);
    assert.equal(cache.delete('k'), true);
    assert.equal(cache.has('k'), false);
  });

  it('clear empties the cache', () => {
    const cache = new LRUCache<string, number>(3);
    cache.set('a', 1);
    cache.clear();
    assert.equal(cache.size, 0);
  });
});
