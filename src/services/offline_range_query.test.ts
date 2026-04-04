import { strict as assert } from 'assert';
import { test } from 'node:test';
import { OfflineRangeQuery, rangeSumSolver } from './offline_range_query.ts';

test('range sum queries', () => {
  const arr = [1, 2, 3, 4, 5];
  const orq = new OfflineRangeQuery<number>();
  const id1 = orq.add(0, 2);
  const id2 = orq.add(1, 4);
  const id3 = orq.add(0, 4);
  const results = orq.process(arr, rangeSumSolver);
  assert.equal(results[id1], 6);
  assert.equal(results[id2], 14);
  assert.equal(results[id3], 15);
});

test('count is correct', () => {
  const orq = new OfflineRangeQuery<number>();
  orq.add(0, 1);
  orq.add(2, 3);
  assert.equal(orq.count, 2);
});

test('single query', () => {
  const arr = [10, 20, 30];
  const orq = new OfflineRangeQuery<number>();
  const id = orq.add(1, 2);
  const results = orq.process(arr, rangeSumSolver);
  assert.equal(results[id], 50);
});
