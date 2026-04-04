import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { blockSort } from './block_sort.js';

describe('blockSort', () => {
  it('sorts basic array', () => {
    assert.deepEqual(blockSort([5, 3, 1, 4, 2]), [1, 2, 3, 4, 5]);
  });

  it('handles empty array', () => {
    assert.deepEqual(blockSort([]), []);
  });

  it('handles single element', () => {
    assert.deepEqual(blockSort([42]), [42]);
  });

  it('handles two elements', () => {
    assert.deepEqual(blockSort([5, 3]), [3, 5]);
    assert.deepEqual(blockSort([3, 5]), [3, 5]);
  });

  it('handles already sorted', () => {
    assert.deepEqual(blockSort([1, 2, 3, 4, 5, 6, 7, 8]), [1, 2, 3, 4, 5, 6, 7, 8]);
  });

  it('handles reverse sorted', () => {
    assert.deepEqual(blockSort([8, 7, 6, 5, 4, 3, 2, 1]), [1, 2, 3, 4, 5, 6, 7, 8]);
  });

  it('handles duplicates', () => {
    assert.deepEqual(blockSort([3, 1, 4, 1, 5, 9, 2, 6, 5, 3]), [1, 1, 2, 3, 3, 4, 5, 5, 6, 9]);
  });

  it('handles all same', () => {
    assert.deepEqual(blockSort([7, 7, 7, 7]), [7, 7, 7, 7]);
  });

  it('handles larger array', () => {
    const arr = [15, 12, 9, 6, 3, 0, 14, 11, 8, 5, 2, 13, 10, 7, 4, 1];
    assert.deepEqual(blockSort(arr), [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15]);
  });

  it('does not mutate original', () => {
    const arr = [3, 1, 2];
    blockSort(arr);
    assert.deepEqual(arr, [3, 1, 2]);
  });
});
