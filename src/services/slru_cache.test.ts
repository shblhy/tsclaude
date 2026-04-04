import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { SLRUCache } from './slru_cache.ts';

describe('SLRUCache', () => {
  it('stores and retrieves values', () => {
    const cache = new SLRUCache<string, number>(4, 4);
    cache.set('a', 1);
    assert.equal(cache.get('a'), 1);
  });

  it('returns undefined for missing keys', () => {
    const cache = new SLRUCache<string, number>(2, 2);
    assert.equal(cache.get('missing'), undefined);
  });

  it('promotes items to protected segment on second access', () => {
    const cache = new SLRUCache<string, number>(2, 2);
    cache.set('a', 1);
    cache.set('b', 2);
    cache.get('a'); // promote 'a' to protected
    // Add more to evict from probationary
    cache.set('c', 3);
    cache.set('d', 4);
    // 'a' should still be in protected segment
    assert.equal(cache.get('a'), 1);
  });

  it('evicts from probationary segment first', () => {
    const cache = new SLRUCache<string, number>(2, 2);
    cache.set('a', 1);
    cache.set('b', 2);
    cache.set('c', 3); // evicts 'a' from probationary
    assert.equal(cache.get('a'), undefined);
    assert.equal(cache.get('b'), 2);
    assert.equal(cache.get('c'), 3);
  });

  it('handles updates to existing keys', () => {
    const cache = new SLRUCache<string, number>(2, 2);
    cache.set('x', 10);
    cache.set('x', 20);
    assert.equal(cache.get('x'), 20);
  });

  it('reports correct size', () => {
    const cache = new SLRUCache<string, number>(3, 3);
    assert.equal(cache.size(), 0);
    cache.set('a', 1);
    cache.set('b', 2);
    assert.equal(cache.size(), 2);
  });

  it('has method works correctly', () => {
    const cache = new SLRUCache<string, number>(2, 2);
    cache.set('key', 42);
    assert.equal(cache.has('key'), true);
    assert.equal(cache.has('nokey'), false);
  });
});
