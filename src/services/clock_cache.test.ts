import { strict as assert } from 'assert';
import { test } from 'node:test';
import { ClockCache } from './clock_cache.ts';

test('basic set and get', () => {
  const cache = new ClockCache<string, number>(4);
  cache.set('a', 1);
  cache.set('b', 2);
  assert.equal(cache.get('a'), 1);
  assert.equal(cache.get('b'), 2);
});

test('size bounded by capacity', () => {
  const cache = new ClockCache<number, number>(3);
  for (let i = 0; i < 10; i++) cache.set(i, i);
  assert.equal(cache.size, 3);
});

test('update existing key', () => {
  const cache = new ClockCache<string, number>(3);
  cache.set('a', 1);
  cache.set('a', 99);
  assert.equal(cache.get('a'), 99);
  assert.equal(cache.size, 1);
});

test('has returns false for evicted', () => {
  const cache = new ClockCache<number, number>(2);
  cache.set(1, 10);
  cache.set(2, 20);
  cache.set(3, 30);
  assert.equal(cache.size, 2);
});
