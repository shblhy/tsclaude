import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { beadSort } from './bead_sort.js';

describe('beadSort', () => {
  it('sorts basic array', () => {
    assert.deepEqual(beadSort([5, 3, 1, 4, 2]), [1, 2, 3, 4, 5]);
  });

  it('handles empty array', () => {
    assert.deepEqual(beadSort([]), []);
  });

  it('handles single element', () => {
    assert.deepEqual(beadSort([42]), [42]);
  });

  it('handles already sorted', () => {
    assert.deepEqual(beadSort([1, 2, 3, 4, 5]), [1, 2, 3, 4, 5]);
  });

  it('handles reverse sorted', () => {
    assert.deepEqual(beadSort([5, 4, 3, 2, 1]), [1, 2, 3, 4, 5]);
  });

  it('handles duplicates', () => {
    assert.deepEqual(beadSort([3, 1, 4, 1, 5, 9, 2, 6, 5, 3]), [1, 1, 2, 3, 3, 4, 5, 5, 6, 9]);
  });

  it('handles all same', () => {
    assert.deepEqual(beadSort([3, 3, 3]), [3, 3, 3]);
  });

  it('handles single column', () => {
    assert.deepEqual(beadSort([1, 1, 1, 1]), [1, 1, 1, 1]);
  });

  it('does not mutate original', () => {
    const arr = [3, 1, 2];
    beadSort(arr);
    assert.deepEqual(arr, [3, 1, 2]);
  });
});
