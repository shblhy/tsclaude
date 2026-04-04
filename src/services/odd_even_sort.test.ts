import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { oddEvenSort } from './odd_even_sort.js';

describe('oddEvenSort', () => {
  it('sorts empty array', () => {
    assert.deepEqual(oddEvenSort([]), []);
  });

  it('sorts single element', () => {
    assert.deepEqual(oddEvenSort([1]), [1]);
  });

  it('sorts already sorted', () => {
    assert.deepEqual(oddEvenSort([1, 2, 3, 4, 5]), [1, 2, 3, 4, 5]);
  });

  it('sorts reverse sorted', () => {
    assert.deepEqual(oddEvenSort([5, 4, 3, 2, 1]), [1, 2, 3, 4, 5]);
  });

  it('sorts random array', () => {
    assert.deepEqual(oddEvenSort([3, 1, 4, 1, 5, 9, 2, 6]), [1, 1, 2, 3, 4, 5, 6, 9]);
  });

  it('sorts negative numbers', () => {
    assert.deepEqual(oddEvenSort([-3, -1, -4, -1, -5]), [-5, -4, -3, -1, -1]);
  });

  it('does not mutate original array', () => {
    const arr = [3, 1, 2];
    oddEvenSort(arr);
    assert.deepEqual(arr, [3, 1, 2]);
  });

  it('sorts with custom comparator descending', () => {
    assert.deepEqual(oddEvenSort([1, 3, 2], (a, b) => b - a), [3, 2, 1]);
  });

  it('sorts two elements', () => {
    assert.deepEqual(oddEvenSort([2, 1]), [1, 2]);
  });
});
