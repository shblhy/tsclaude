import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { shellSort } from './shell_sort.js';

describe('shellSort', () => {
  it('sorts an empty array', () => {
    assert.deepEqual(shellSort([]), []);
  });

  it('sorts a single element', () => {
    assert.deepEqual(shellSort([42]), [42]);
  });

  it('sorts already sorted array', () => {
    assert.deepEqual(shellSort([1, 2, 3, 4, 5]), [1, 2, 3, 4, 5]);
  });

  it('sorts reverse sorted array', () => {
    assert.deepEqual(shellSort([5, 4, 3, 2, 1]), [1, 2, 3, 4, 5]);
  });

  it('sorts array with duplicates', () => {
    assert.deepEqual(shellSort([3, 1, 4, 1, 5, 9, 2, 6]), [1, 1, 2, 3, 4, 5, 6, 9]);
  });

  it('sorts negative numbers', () => {
    assert.deepEqual(shellSort([-3, -1, -4, 0, 2]), [-4, -3, -1, 0, 2]);
  });

  it('uses custom comparator', () => {
    assert.deepEqual(shellSort([1, 2, 3, 4, 5], (a, b) => b - a), [5, 4, 3, 2, 1]);
  });

  it('does not mutate original array', () => {
    const arr = [3, 1, 2];
    shellSort(arr);
    assert.deepEqual(arr, [3, 1, 2]);
  });
});
