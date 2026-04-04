import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { flashSort } from './flashsort.js';

describe('flashSort', () => {
  it('sorts basic array', () => {
    assert.deepEqual(flashSort([5, 3, 1, 4, 2]), [1, 2, 3, 4, 5]);
  });

  it('handles empty array', () => {
    assert.deepEqual(flashSort([]), []);
  });

  it('handles single element', () => {
    assert.deepEqual(flashSort([42]), [42]);
  });

  it('handles two elements', () => {
    assert.deepEqual(flashSort([5, 3]), [3, 5]);
  });

  it('handles already sorted', () => {
    assert.deepEqual(flashSort([1, 2, 3, 4, 5]), [1, 2, 3, 4, 5]);
  });

  it('handles reverse sorted', () => {
    assert.deepEqual(flashSort([5, 4, 3, 2, 1]), [1, 2, 3, 4, 5]);
  });

  it('handles duplicates', () => {
    assert.deepEqual(flashSort([3, 1, 4, 1, 5, 9, 2, 6, 5, 3]), [1, 1, 2, 3, 3, 4, 5, 5, 6, 9]);
  });

  it('handles all same', () => {
    assert.deepEqual(flashSort([7, 7, 7]), [7, 7, 7]);
  });

  it('handles large random array', () => {
    const arr = Array.from({length: 100}, (_, i) => 100 - i);
    const sorted = flashSort(arr);
    for (let i = 1; i < sorted.length; i++) {
      assert.ok(sorted[i - 1] <= sorted[i]);
    }
  });

  it('does not mutate original', () => {
    const arr = [3, 1, 2];
    flashSort(arr);
    assert.deepEqual(arr, [3, 1, 2]);
  });
});
