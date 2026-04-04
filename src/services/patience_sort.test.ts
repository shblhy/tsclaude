import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { patienceSort, longestIncreasingSubsequence } from './patience_sort.js';

describe('patienceSort', () => {
  it('sorts empty array', () => {
    assert.deepEqual(patienceSort([]), []);
  });

  it('sorts single element', () => {
    assert.deepEqual(patienceSort([5]), [5]);
  });

  it('sorts already sorted', () => {
    assert.deepEqual(patienceSort([1, 2, 3, 4, 5]), [1, 2, 3, 4, 5]);
  });

  it('sorts reverse sorted', () => {
    assert.deepEqual(patienceSort([5, 4, 3, 2, 1]), [1, 2, 3, 4, 5]);
  });

  it('sorts random array', () => {
    assert.deepEqual(patienceSort([3, 1, 4, 1, 5, 9, 2, 6]), [1, 1, 2, 3, 4, 5, 6, 9]);
  });

  it('does not mutate original', () => {
    const arr = [3, 1, 2];
    patienceSort(arr);
    assert.deepEqual(arr, [3, 1, 2]);
  });
});

describe('longestIncreasingSubsequence', () => {
  it('returns LIS length', () => {
    // LIS of [3,1,4,1,5,9,2,6] is length 4: [1,4,5,9] or [1,4,5,6]
    assert.equal(longestIncreasingSubsequence([3, 1, 4, 1, 5, 9, 2, 6]), 4);
  });

  it('sorted array has LIS = length', () => {
    assert.equal(longestIncreasingSubsequence([1, 2, 3, 4, 5]), 5);
  });

  it('reverse sorted has LIS = 1', () => {
    assert.equal(longestIncreasingSubsequence([5, 4, 3, 2, 1]), 1);
  });

  it('single element', () => {
    assert.equal(longestIncreasingSubsequence([7]), 1);
  });

  it('empty array', () => {
    assert.equal(longestIncreasingSubsequence([]), 0);
  });
});
