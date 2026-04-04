import { strict as assert } from 'assert';
import { test } from 'node:test';
import { RandomReplacementCache } from './random_replacement_cache.ts';

test('basic set and get', () => {
  const cache = new RandomReplacementCache<string, number>(3);
  cache.set('a', 1);
  assert.equal(cache.get('a'), 1);
});

test('size bounded by capacity', () => {
  const cache = new RandomReplacementCache<number, number>(3);
  for (let i = 0; i < 10; i++) cache.set(i, i);
  assert.equal(cache.size, 3);
});

test('update does not grow', () => {
  const cache = new RandomReplacementCache<string, number>(3);
  cache.set('a', 1);
  cache.set('a', 99);
  assert.equal(cache.size, 1);
  assert.equal(cache.get('a'), 99);
});

test('missing key returns undefined', () => {
  const cache = new RandomReplacementCache<string, number>(3);
  assert.equal(cache.get('missing'), undefined);
});
