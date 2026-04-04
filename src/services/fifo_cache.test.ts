import { strict as assert } from 'assert';
import { test } from 'node:test';
import { FIFOCache } from './fifo_cache.ts';

test('basic set and get', () => {
  const cache = new FIFOCache<string, number>(3);
  cache.set('a', 1);
  assert.equal(cache.get('a'), 1);
});

test('evicts first inserted', () => {
  const cache = new FIFOCache<string, number>(2);
  cache.set('a', 1);
  cache.set('b', 2);
  cache.set('c', 3); // should evict 'a'
  assert.equal(cache.has('a'), false);
  assert.equal(cache.has('b'), true);
  assert.equal(cache.has('c'), true);
});

test('update does not change order', () => {
  const cache = new FIFOCache<string, number>(2);
  cache.set('a', 1);
  cache.set('b', 2);
  cache.set('a', 99); // update, no eviction change
  cache.set('c', 3); // evicts 'a' (still first in)
  assert.equal(cache.has('a'), false);
});

test('delete works', () => {
  const cache = new FIFOCache<string, number>(3);
  cache.set('x', 10);
  assert.equal(cache.delete('x'), true);
  assert.equal(cache.has('x'), false);
});
