import { strict as assert } from 'assert';
import { test } from 'node:test';
import { LRUCacheK } from './lru_cache_k.ts';

test('basic set and get', () => {
  const cache = new LRUCacheK<string, number>(3, 2);
  cache.set('a', 1);
  cache.set('b', 2);
  assert.equal(cache.get('a'), 1);
  assert.equal(cache.get('b'), 2);
});

test('evicts least recently used on capacity', () => {
  const cache = new LRUCacheK<string, number>(2, 2);
  cache.set('a', 1);
  cache.set('b', 2);
  cache.set('c', 3);
  assert.equal(cache.size, 2);
});

test('has returns correct value', () => {
  const cache = new LRUCacheK<string, number>(3, 2);
  cache.set('x', 10);
  assert.equal(cache.has('x'), true);
  assert.equal(cache.has('y'), false);
});

test('update existing key', () => {
  const cache = new LRUCacheK<string, number>(3, 2);
  cache.set('a', 1);
  cache.set('a', 99);
  assert.equal(cache.get('a'), 99);
  assert.equal(cache.size, 1);
});
