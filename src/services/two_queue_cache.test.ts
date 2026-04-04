import { strict as assert } from 'assert';
import { test } from 'node:test';
import { TwoQueueCache } from './two_queue_cache.ts';

test('basic set and get', () => {
  const cache = new TwoQueueCache<string, number>(8);
  cache.set('a', 1);
  cache.set('b', 2);
  assert.equal(cache.get('a'), 1);
  assert.equal(cache.get('b'), 2);
});

test('get returns undefined for missing', () => {
  const cache = new TwoQueueCache<string, number>(8);
  assert.equal(cache.get('missing'), undefined);
});

test('size reflects stored entries', () => {
  const cache = new TwoQueueCache<number, number>(8);
  cache.set(1, 10);
  cache.set(2, 20);
  cache.set(3, 30);
  assert.ok(cache.size >= 1);
});

test('has returns false for unknown', () => {
  const cache = new TwoQueueCache<string, number>(8);
  assert.equal(cache.has('x'), false);
});
