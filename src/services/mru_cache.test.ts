import { strict as assert } from 'assert';
import { test } from 'node:test';
import { MRUCache } from './mru_cache.ts';

test('basic set and get', () => {
  const cache = new MRUCache<string, number>(3);
  cache.set('a', 1);
  cache.set('b', 2);
  assert.equal(cache.get('a'), 1);
});

test('evicts most recently used', () => {
  const cache = new MRUCache<string, number>(2);
  cache.set('a', 1);
  cache.set('b', 2);
  cache.get('b'); // b is now MRU
  cache.set('c', 3); // should evict b
  assert.equal(cache.has('b'), false);
  assert.equal(cache.has('a'), true);
  assert.equal(cache.has('c'), true);
});

test('size is bounded', () => {
  const cache = new MRUCache<number, number>(3);
  for (let i = 0; i < 10; i++) cache.set(i, i);
  assert.equal(cache.size, 3);
});

test('update does not grow size', () => {
  const cache = new MRUCache<string, number>(3);
  cache.set('a', 1);
  cache.set('a', 2);
  assert.equal(cache.size, 1);
  assert.equal(cache.get('a'), 2);
});
