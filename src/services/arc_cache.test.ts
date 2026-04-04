import { strict as assert } from 'assert';
import { test } from 'node:test';
import { ARCCache } from './arc_cache.ts';

test('basic set and get', () => {
  const cache = new ARCCache<string, number>(4);
  cache.set('a', 1);
  cache.set('b', 2);
  assert.equal(cache.get('a'), 1);
  assert.equal(cache.get('b'), 2);
});

test('size bounded by capacity', () => {
  const cache = new ARCCache<number, number>(3);
  for (let i = 0; i < 10; i++) cache.set(i, i);
  assert.ok(cache.size <= 3);
});

test('missing key returns undefined', () => {
  const cache = new ARCCache<string, number>(4);
  assert.equal(cache.get('missing'), undefined);
});

test('has returns correct value', () => {
  const cache = new ARCCache<string, number>(4);
  cache.set('x', 42);
  assert.equal(cache.has('x'), true);
  assert.equal(cache.has('y'), false);
});
