/**
 * Tests for PromptCacheManager
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { PromptCacheManager } from './prompt_cache_manager.js';

describe('PromptCacheManager', () => {
  describe('get and set', () => {
    it('returns undefined for cache miss', () => {
      const cache = new PromptCacheManager();
      assert.equal(cache.get('unknown-key'), undefined);
    });

    it('returns cached value after set', () => {
      const cache = new PromptCacheManager();
      cache.set('key1', 'response text');
      assert.equal(cache.get('key1'), 'response text');
    });

    it('returns most recent value for same key', () => {
      const cache = new PromptCacheManager();
      cache.set('key1', 'first');
      cache.set('key1', 'second');
      assert.equal(cache.get('key1'), 'second');
    });

    it('stores multiple keys independently', () => {
      const cache = new PromptCacheManager();
      cache.set('a', 'value-a');
      cache.set('b', 'value-b');
      assert.equal(cache.get('a'), 'value-a');
      assert.equal(cache.get('b'), 'value-b');
    });
  });

  describe('has', () => {
    it('returns false for cache miss', () => {
      const cache = new PromptCacheManager();
      assert.equal(cache.has('unknown'), false);
    });

    it('returns true after set', () => {
      const cache = new PromptCacheManager();
      cache.set('key', 'value');
      assert.equal(cache.has('key'), true);
    });

    it('returns false after delete', () => {
      const cache = new PromptCacheManager();
      cache.set('key', 'value');
      cache.delete('key');
      assert.equal(cache.has('key'), false);
    });
  });

  describe('delete', () => {
    it('removes the entry', () => {
      const cache = new PromptCacheManager();
      cache.set('key', 'value');
      cache.delete('key');
      assert.equal(cache.get('key'), undefined);
    });

    it('deleting unknown key is no-op', () => {
      const cache = new PromptCacheManager();
      assert.doesNotThrow(() => cache.delete('nonexistent'));
    });

    it('does not affect other entries', () => {
      const cache = new PromptCacheManager();
      cache.set('a', '1');
      cache.set('b', '2');
      cache.delete('a');
      assert.equal(cache.get('b'), '2');
    });
  });

  describe('clear', () => {
    it('removes all entries', () => {
      const cache = new PromptCacheManager();
      cache.set('a', '1');
      cache.set('b', '2');
      cache.clear();
      assert.equal(cache.has('a'), false);
      assert.equal(cache.has('b'), false);
    });

    it('size returns 0 after clear', () => {
      const cache = new PromptCacheManager();
      cache.set('a', '1');
      cache.clear();
      assert.equal(cache.size(), 0);
    });
  });

  describe('size', () => {
    it('returns 0 initially', () => {
      const cache = new PromptCacheManager();
      assert.equal(cache.size(), 0);
    });

    it('increments on set', () => {
      const cache = new PromptCacheManager();
      cache.set('a', '1');
      assert.equal(cache.size(), 1);
      cache.set('b', '2');
      assert.equal(cache.size(), 2);
    });

    it('does not increment on update', () => {
      const cache = new PromptCacheManager();
      cache.set('a', '1');
      cache.set('a', '2');
      assert.equal(cache.size(), 1);
    });

    it('decrements on delete', () => {
      const cache = new PromptCacheManager();
      cache.set('a', '1');
      cache.delete('a');
      assert.equal(cache.size(), 0);
    });
  });

  describe('maxSize eviction', () => {
    it('evicts oldest entry when max is exceeded', () => {
      const cache = new PromptCacheManager({ maxSize: 2 });
      cache.set('a', '1');
      cache.set('b', '2');
      cache.set('c', '3'); // should evict 'a'
      assert.equal(cache.has('a'), false);
      assert.equal(cache.has('b'), true);
      assert.equal(cache.has('c'), true);
    });

    it('size does not exceed maxSize', () => {
      const cache = new PromptCacheManager({ maxSize: 3 });
      cache.set('a', '1');
      cache.set('b', '2');
      cache.set('c', '3');
      cache.set('d', '4');
      assert.equal(cache.size(), 3);
    });

    it('no eviction when maxSize is not set', () => {
      const cache = new PromptCacheManager();
      for (let i = 0; i < 100; i++) cache.set(`key${i}`, `val${i}`);
      assert.equal(cache.size(), 100);
    });
  });
});
