import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { strandSort } from './strand_sort.js';

describe('strandSort', () => {
  it('sorts basic array', () => {
    assert.deepEqual(strandSort([3, 1, 4, 1, 5, 9, 2, 6, 5, 3, 5]), [1, 1, 2, 3, 3, 4, 5, 5, 5, 6, 9]);
  });

  it('handles empty array', () => {
    assert.deepEqual(strandSort([]), []);
  });

  it('handles single element', () => {
    assert.deepEqual(strandSort([42]), [42]);
  });

  it('handles already sorted', () => {
    assert.deepEqual(strandSort([1, 2, 3, 4, 5]), [1, 2, 3, 4, 5]);
  });

  it('handles reverse sorted', () => {
    assert.deepEqual(strandSort([5, 4, 3, 2, 1]), [1, 2, 3, 4, 5]);
  });

  it('handles duplicates', () => {
    assert.deepEqual(strandSort([2, 2, 2, 1, 1]), [1, 1, 2, 2, 2]);
  });

  it('handles two elements', () => {
    assert.deepEqual(strandSort([5, 3]), [3, 5]);
    assert.deepEqual(strandSort([3, 5]), [3, 5]);
  });

  it('does not mutate original', () => {
    const arr = [3, 1, 2];
    strandSort(arr);
    assert.deepEqual(arr, [3, 1, 2]);
  });
});
