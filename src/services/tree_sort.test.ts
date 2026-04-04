import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { treeSort } from './tree_sort.js';

describe('treeSort', () => {
  it('sorts basic array', () => {
    assert.deepEqual(treeSort([5, 3, 1, 4, 2]), [1, 2, 3, 4, 5]);
  });

  it('handles empty array', () => {
    assert.deepEqual(treeSort([]), []);
  });

  it('handles single element', () => {
    assert.deepEqual(treeSort([42]), [42]);
  });

  it('handles already sorted', () => {
    assert.deepEqual(treeSort([1, 2, 3, 4, 5]), [1, 2, 3, 4, 5]);
  });

  it('handles reverse sorted', () => {
    assert.deepEqual(treeSort([5, 4, 3, 2, 1]), [1, 2, 3, 4, 5]);
  });

  it('handles duplicates', () => {
    assert.deepEqual(treeSort([3, 1, 4, 1, 5, 9, 2, 6, 5, 3]), [1, 1, 2, 3, 3, 4, 5, 5, 6, 9]);
  });

  it('handles negative numbers', () => {
    assert.deepEqual(treeSort([-3, 1, -1, 0, 2]), [-3, -1, 0, 1, 2]);
  });

  it('handles all same elements', () => {
    assert.deepEqual(treeSort([5, 5, 5]), [5, 5, 5]);
  });

  it('does not mutate original', () => {
    const arr = [3, 1, 2];
    treeSort(arr);
    assert.deepEqual(arr, [3, 1, 2]);
  });
});
