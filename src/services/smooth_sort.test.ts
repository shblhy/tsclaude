import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { smoothSort } from './smooth_sort.js';

describe('smoothSort', () => {
  it('sorts empty array', () => {
    assert.deepEqual(smoothSort([]), []);
  });

  it('sorts single element', () => {
    assert.deepEqual(smoothSort([1]), [1]);
  });

  it('sorts two elements', () => {
    assert.deepEqual(smoothSort([2, 1]), [1, 2]);
  });

  it('sorts already sorted', () => {
    assert.deepEqual(smoothSort([1, 2, 3, 4, 5]), [1, 2, 3, 4, 5]);
  });

  it('sorts reverse sorted', () => {
    assert.deepEqual(smoothSort([5, 4, 3, 2, 1]), [1, 2, 3, 4, 5]);
  });

  it('sorts random array', () => {
    assert.deepEqual(smoothSort([3, 1, 4, 1, 5, 9, 2, 6]), [1, 1, 2, 3, 4, 5, 6, 9]);
  });

  it('sorts with duplicates', () => {
    assert.deepEqual(smoothSort([2, 2, 1, 1, 3]), [1, 1, 2, 2, 3]);
  });

  it('does not mutate original', () => {
    const arr = [3, 1, 2];
    smoothSort(arr);
    assert.deepEqual(arr, [3, 1, 2]);
  });

  it('sorts large array', () => {
    const arr = Array.from({ length: 50 }, (_, i) => 50 - i);
    const result = smoothSort(arr);
    for (let i = 0; i < result.length - 1; i++) {
      assert.equal(result[i] <= result[i + 1], true);
    }
  });
});
