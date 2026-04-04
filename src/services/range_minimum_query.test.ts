import { strict as assert } from 'assert';
import { test } from 'node:test';
import { RangeMinimumQuery } from './range_minimum_query.ts';

test('basic range minimum', () => {
  const rmq = new RangeMinimumQuery([3, 1, 4, 1, 5, 9, 2, 6]);
  assert.equal(rmq.query(0, 7), 1);
  assert.equal(rmq.query(4, 7), 2);
  assert.equal(rmq.query(0, 2), 1);
});

test('single element range', () => {
  const rmq = new RangeMinimumQuery([5, 3, 8, 1, 7]);
  assert.equal(rmq.query(2, 2), 8);
  assert.equal(rmq.query(3, 3), 1);
});

test('sorted array', () => {
  const rmq = new RangeMinimumQuery([1, 2, 3, 4, 5]);
  assert.equal(rmq.query(0, 4), 1);
  assert.equal(rmq.query(2, 4), 3);
});
