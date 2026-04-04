import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { TinyLFUCache } from './tinylfu_cache.ts';

describe('TinyLFUCache', () => {
  it('stores and retrieves values', () => {
    const cache = new TinyLFUCache<string, number>(10);
    cache.set('a', 1);
    assert.equal(cache.get('a'), 1);
  });

  it('returns undefined for missing keys', () => {
    const cache = new TinyLFUCache<string, number>(5);
    assert.equal(cache.get('missing'), undefined);
  });

  it('evicts least frequently used items', () => {
    const cache = new TinyLFUCache<string, number>(3);
    cache.set('a', 1);
    cache.set('b', 2);
    cache.set('c', 3);
    cache.get('a'); // freq: a=2, b=1, c=1
    cache.get('a'); // freq: a=3, b=1, c=1
    cache.get('b'); // freq: a=3, b=2, c=1
    cache.set('d', 4); // should evict 'c' (lowest freq)
    assert.equal(cache.get('c'), undefined);
    assert.equal(cache.get('a'), 1);
    assert.equal(cache.get('b'), 2);
    assert.equal(cache.get('d'), 4);
  });

  it('updates value for existing key', () => {
    const cache = new TinyLFUCache<string, number>(5);
    cache.set('x', 10);
    cache.set('x', 20);
    assert.equal(cache.get('x'), 20);
  });

  it('handles capacity of 1', () => {
    const cache = new TinyLFUCache<string, number>(1);
    cache.set('a', 1);
    cache.set('b', 2);
    // One of them should be evicted
    const hasA = cache.get('a') !== undefined;
    const hasB = cache.get('b') !== undefined;
    assert.ok(hasA || hasB);
    assert.ok(!(hasA && hasB)); // can't have both
  });

  it('reports correct size', () => {
    const cache = new TinyLFUCache<string, number>(5);
    assert.equal(cache.size(), 0);
    cache.set('a', 1);
    cache.set('b', 2);
    assert.equal(cache.size(), 2);
  });

  it('has method works', () => {
    const cache = new TinyLFUCache<number, string>(3);
    cache.set(1, 'one');
    assert.equal(cache.has(1), true);
    assert.equal(cache.has(2), false);
  });
});
