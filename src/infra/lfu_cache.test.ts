import { describe, it } from 'node:test';
import assert from 'node:assert';
import { LFUCache } from './lfu_cache';

describe('LFUCache', () => {
  it('should set and get values', () => {
    const cache = new LFUCache<number>(3);
    cache.set('a', 1);
    cache.set('b', 2);

    assert.strictEqual(cache.get('a'), 1);
    assert.strictEqual(cache.get('b'), 2);
  });

  it('should evict least frequently used item', () => {
    const cache = new LFUCache<number>(2);
    cache.set('a', 1);
    cache.set('b', 2);
    cache.get('a');
    cache.get('a');
    cache.set('c', 3);

    assert.strictEqual(cache.get('a'), 1);
    assert.strictEqual(cache.get('b'), undefined);
    assert.strictEqual(cache.get('c'), 3);
  });

  it('should handle tie-breaking with LRU', () => {
    const cache = new LFUCache<number>(2);
    cache.set('a', 1);
    cache.set('b', 2);
    cache.set('c', 3);

    assert.strictEqual(cache.get('a'), undefined);
    assert.strictEqual(cache.get('b'), 2);
    assert.strictEqual(cache.get('c'), 3);
  });

  it('should update frequency on access', () => {
    const cache = new LFUCache<number>(2);
    cache.set('a', 1);
    cache.set('b', 2);
    cache.get('b');
    cache.get('b');
    cache.set('c', 3);

    assert.strictEqual(cache.get('a'), undefined);
    assert.strictEqual(cache.get('b'), 2);
  });

  it('should handle has correctly', () => {
    const cache = new LFUCache<number>(2);
    cache.set('a', 1);

    assert.strictEqual(cache.has('a'), true);
    assert.strictEqual(cache.has('b'), false);
  });

  it('should delete items', () => {
    const cache = new LFUCache<number>(2);
    cache.set('a', 1);
    cache.delete('a');

    assert.strictEqual(cache.get('a'), undefined);
    assert.strictEqual(cache.size, 0);
  });

  it('should clear all items', () => {
    const cache = new LFUCache<number>(2);
    cache.set('a', 1);
    cache.set('b', 2);
    cache.clear();

    assert.strictEqual(cache.size, 0);
    assert.strictEqual(cache.get('a'), undefined);
  });

  it('should track statistics', () => {
    const cache = new LFUCache<number>(2);
    cache.set('a', 1);
    cache.get('a');
    cache.get('b');

    const stats = cache.stats();
    assert.strictEqual(stats.hits, 1);
    assert.strictEqual(stats.misses, 1);
    assert.strictEqual(stats.hitRate, 0.5);
  });
});
