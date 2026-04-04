import { strict as assert } from 'assert';
import { test } from 'node:test';
import { MergeSortTree } from './merge_sort_tree.ts';

test('count elements <= val in range', () => {
  const mst = new MergeSortTree([1, 3, 5, 2, 4]);
  assert.equal(mst.countLessEqual(0, 4, 3), 3); // 1,2,3
  assert.equal(mst.countLessEqual(0, 2, 3), 2); // 1,3
  assert.equal(mst.countLessEqual(0, 4, 5), 5);
});

test('single element range', () => {
  const mst = new MergeSortTree([1, 2, 3, 4, 5]);
  assert.equal(mst.countLessEqual(2, 2, 3), 1);
  assert.equal(mst.countLessEqual(2, 2, 2), 0);
});

test('no elements <= val', () => {
  const mst = new MergeSortTree([5, 6, 7]);
  assert.equal(mst.countLessEqual(0, 2, 4), 0);
});
