import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { combSort } from './comb_sort.js';

describe('combSort', () => {
  it('sorts empty array', () => {
    assert.deepEqual(combSort([]), []);
  });

  it('sorts single element', () => {
    assert.deepEqual(combSort([42]), [42]);
  });

  it('sorts already sorted', () => {
    assert.deepEqual(combSort([1, 2, 3, 4, 5]), [1, 2, 3, 4, 5]);
  });

  it('sorts reverse sorted', () => {
    assert.deepEqual(combSort([5, 4, 3, 2, 1]), [1, 2, 3, 4, 5]);
  });

  it('sorts random array', () => {
    assert.deepEqual(combSort([3, 1, 4, 1, 5, 9, 2, 6]), [1, 1, 2, 3, 4, 5, 6, 9]);
  });

  it('sorts duplicates', () => {
    assert.deepEqual(combSort([2, 2, 2, 1, 1]), [1, 1, 2, 2, 2]);
  });

  it('does not mutate original', () => {
    const arr = [3, 1, 2];
    combSort(arr);
    assert.deepEqual(arr, [3, 1, 2]);
  });

  it('sorts with custom comparator', () => {
    assert.deepEqual(combSort([1, 3, 2], (a, b) => b - a), [3, 2, 1]);
  });

  it('sorts large array', () => {
    const arr = Array.from({ length: 100 }, (_, i) => 100 - i);
    const result = combSort(arr);
    for (let i = 0; i < result.length - 1; i++) {
      assert.equal(result[i] <= result[i + 1], true);
    }
  });
});
