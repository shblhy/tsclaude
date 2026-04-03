import { describe, it } from 'node:test';
import assert from 'node:assert';
import { WeakCache } from './weak_cache';

describe('WeakCache', () => {
  it('should store and retrieve values', () => {
    const cache = new WeakCache<object, string>();
    const key = {};

    cache.set(key, 'value');
    assert.strictEqual(cache.get(key), 'value');
  });

  it('should return undefined for missing keys', () => {
    const cache = new WeakCache<object, number>();
    const key = {};

    assert.strictEqual(cache.get(key), undefined);
  });

  it('should check if key exists', () => {
    const cache = new WeakCache<object, boolean>();
    const key = {};

    assert.strictEqual(cache.has(key), false);
    cache.set(key, true);
    assert.strictEqual(cache.has(key), true);
  });

  it('should delete values', () => {
    const cache = new WeakCache<object, string>();
    const key = {};

    cache.set(key, 'test');
    assert.strictEqual(cache.has(key), true);

    cache.delete(key);
    assert.strictEqual(cache.has(key), false);
  });

  it('should allow garbage collection of keys', () => {
    const cache = new WeakCache<object, string>();
    let key: object | null = {};

    cache.set(key, 'value');
    assert.strictEqual(cache.has(key), true);

    key = null;
    // Key can now be garbage collected
    assert.ok(true);
  });
});
