import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { pigeonHoleSort } from './pigeon_hole_sort.js';

describe('pigeonHoleSort', () => {
  it('sorts basic array', () => {
    assert.deepEqual(pigeonHoleSort([8, 3, 2, 7, 4, 6, 8]), [2, 3, 4, 6, 7, 8, 8]);
  });

  it('handles empty array', () => {
    assert.deepEqual(pigeonHoleSort([]), []);
  });

  it('handles single element', () => {
    assert.deepEqual(pigeonHoleSort([42]), [42]);
  });

  it('handles already sorted', () => {
    assert.deepEqual(pigeonHoleSort([1, 2, 3, 4, 5]), [1, 2, 3, 4, 5]);
  });

  it('handles reverse sorted', () => {
    assert.deepEqual(pigeonHoleSort([5, 4, 3, 2, 1]), [1, 2, 3, 4, 5]);
  });

  it('handles duplicates', () => {
    assert.deepEqual(pigeonHoleSort([3, 1, 4, 1, 5, 9, 2, 6, 5, 3]), [1, 1, 2, 3, 3, 4, 5, 5, 6, 9]);
  });

  it('handles all same elements', () => {
    assert.deepEqual(pigeonHoleSort([3, 3, 3]), [3, 3, 3]);
  });

  it('handles negative numbers', () => {
    assert.deepEqual(pigeonHoleSort([-3, 1, -1, 0, 2]), [-3, -1, 0, 1, 2]);
  });

  it('does not mutate original', () => {
    const arr = [3, 1, 2];
    pigeonHoleSort(arr);
    assert.deepEqual(arr, [3, 1, 2]);
  });
});
