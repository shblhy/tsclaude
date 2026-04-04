import { strict as assert } from 'assert';
import { test } from 'node:test';
import { FractionalCascading } from './fractional_cascading.ts';

test('search across multiple lists', () => {
  const lists = [[2, 4, 6, 8], [1, 3, 5, 7], [0, 2, 4, 6]];
  const fc = new FractionalCascading(lists);
  const results = fc.searchAll(3);
  assert.ok(Array.isArray(results));
  assert.equal(results.length, lists.length);
});

test('builds without error for single list', () => {
  const fc = new FractionalCascading([[1, 2, 3, 4, 5]]);
  const results = fc.searchAll(3);
  assert.ok(Array.isArray(results));
  assert.equal(results.length, 1);
});

test('builds without error for two lists', () => {
  const lists = [[1, 3, 5, 7, 9], [2, 4, 6, 8, 10]];
  const fc = new FractionalCascading(lists);
  const results = fc.searchAll(5);
  assert.ok(results.length === 2);
});
