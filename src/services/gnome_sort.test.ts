import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { gnomeSort } from './gnome_sort.js';

describe('gnomeSort', () => {
  it('sorts empty array', () => {
    assert.deepEqual(gnomeSort([]), []);
  });

  it('sorts single element', () => {
    assert.deepEqual(gnomeSort([1]), [1]);
  });

  it('sorts two elements', () => {
    assert.deepEqual(gnomeSort([2, 1]), [1, 2]);
  });

  it('sorts already sorted', () => {
    assert.deepEqual(gnomeSort([1, 2, 3, 4, 5]), [1, 2, 3, 4, 5]);
  });

  it('sorts reverse sorted', () => {
    assert.deepEqual(gnomeSort([5, 4, 3, 2, 1]), [1, 2, 3, 4, 5]);
  });

  it('sorts random array', () => {
    assert.deepEqual(gnomeSort([3, 1, 4, 1, 5, 9]), [1, 1, 3, 4, 5, 9]);
  });

  it('sorts with duplicates', () => {
    assert.deepEqual(gnomeSort([3, 1, 2, 1, 3]), [1, 1, 2, 3, 3]);
  });

  it('does not mutate original', () => {
    const arr = [3, 1, 2];
    gnomeSort(arr);
    assert.deepEqual(arr, [3, 1, 2]);
  });

  it('sorts with custom comparator descending', () => {
    assert.deepEqual(gnomeSort([1, 3, 2], (a, b) => b - a), [3, 2, 1]);
  });
});
