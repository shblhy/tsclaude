import { strict as assert } from 'assert';
import { test } from 'node:test';
import { SparseTableRMQ } from './sparse_table_rmq.ts';

test('range min query', () => {
  const rmq = new SparseTableRMQ([3, 1, 4, 1, 5, 9, 2, 6]);
  assert.equal(rmq.queryMin(0, 7), 1);
  assert.equal(rmq.queryMin(4, 7), 2);
});

test('range min index', () => {
  const rmq = new SparseTableRMQ([3, 1, 4, 1, 5, 9]);
  const idx = rmq.queryMinIdx(0, 5);
  assert.equal(idx, 1); // arr[1] = 1
});

test('single element range', () => {
  const rmq = new SparseTableRMQ([5, 3, 8]);
  assert.equal(rmq.queryMin(2, 2), 8);
  assert.equal(rmq.queryMinIdx(0, 0), 0);
});
