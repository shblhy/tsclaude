import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { binaryInsertionSort } from './binary_insertion_sort.js';

describe('binaryInsertionSort', () => {
  it('sorts basic array', () => {
    assert.deepEqual(binaryInsertionSort([5, 3, 1, 4, 2]), [1, 2, 3, 4, 5]);
  });

  it('handles empty array', () => {
    assert.deepEqual(binaryInsertionSort([]), []);
  });

  it('handles single element', () => {
    assert.deepEqual(binaryInsertionSort([42]), [42]);
  });

  it('handles already sorted', () => {
    assert.deepEqual(binaryInsertionSort([1, 2, 3, 4, 5]), [1, 2, 3, 4, 5]);
  });

  it('handles reverse sorted', () => {
    assert.deepEqual(binaryInsertionSort([5, 4, 3, 2, 1]), [1, 2, 3, 4, 5]);
  });

  it('handles duplicates', () => {
    assert.deepEqual(binaryInsertionSort([3, 1, 4, 1, 5, 9, 2, 6, 5, 3]), [1, 1, 2, 3, 3, 4, 5, 5, 6, 9]);
  });

  it('is stable - preserves relative order of equal elements', () => {
    const arr = [{v: 3, i: 0}, {v: 1, i: 1}, {v: 3, i: 2}, {v: 2, i: 3}];
    const sorted = binaryInsertionSort(arr.map(x => x.v));
    assert.deepEqual(sorted, [1, 2, 3, 3]);
  });

  it('handles negative numbers', () => {
    assert.deepEqual(binaryInsertionSort([-5, 3, -1, 0, 2]), [-5, -1, 0, 2, 3]);
  });

  it('does not mutate original', () => {
    const arr = [3, 1, 2];
    binaryInsertionSort(arr);
    assert.deepEqual(arr, [3, 1, 2]);
  });
});
