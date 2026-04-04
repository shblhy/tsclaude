import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { timSort } from './tim_sort.js';

describe('timSort', () => {
  it('sorts an empty array', () => {
    assert.deepEqual(timSort([]), []);
  });

  it('sorts a single element', () => {
    assert.deepEqual(timSort([7]), [7]);
  });

  it('sorts already sorted array', () => {
    assert.deepEqual(timSort([1, 2, 3, 4, 5]), [1, 2, 3, 4, 5]);
  });

  it('sorts reverse sorted array', () => {
    assert.deepEqual(timSort([5, 4, 3, 2, 1]), [1, 2, 3, 4, 5]);
  });

  it('sorts random array', () => {
    assert.deepEqual(timSort([38, 27, 43, 3, 9, 82, 10]), [3, 9, 10, 27, 38, 43, 82]);
  });

  it('sorts array with duplicates', () => {
    assert.deepEqual(timSort([4, 2, 4, 1, 2]), [1, 2, 2, 4, 4]);
  });

  it('sorts large array', () => {
    const arr = Array.from({ length: 100 }, (_, i) => 100 - i);
    const expected = Array.from({ length: 100 }, (_, i) => i + 1);
    assert.deepEqual(timSort(arr), expected);
  });

  it('uses custom comparator for descending order', () => {
    assert.deepEqual(timSort([1, 3, 2], (a, b) => b - a), [3, 2, 1]);
  });

  it('does not mutate original array', () => {
    const arr = [3, 1, 2];
    timSort(arr);
    assert.deepEqual(arr, [3, 1, 2]);
  });
});
