import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { americanFlagSort } from './american_flag_sort.js';

describe('americanFlagSort', () => {
  it('sorts basic array', () => {
    assert.deepEqual(americanFlagSort([5, 3, 1, 4, 2]), [1, 2, 3, 4, 5]);
  });

  it('handles empty array', () => {
    assert.deepEqual(americanFlagSort([]), []);
  });

  it('handles single element', () => {
    assert.deepEqual(americanFlagSort([42]), [42]);
  });

  it('handles already sorted', () => {
    assert.deepEqual(americanFlagSort([1, 2, 3, 4, 5]), [1, 2, 3, 4, 5]);
  });

  it('handles reverse sorted', () => {
    assert.deepEqual(americanFlagSort([255, 128, 64, 32, 16, 8, 4, 2, 1, 0]), [0, 1, 2, 4, 8, 16, 32, 64, 128, 255]);
  });

  it('handles duplicates', () => {
    assert.deepEqual(americanFlagSort([3, 1, 4, 1, 5, 9, 2, 6, 5, 3]), [1, 1, 2, 3, 3, 4, 5, 5, 6, 9]);
  });

  it('handles zeros', () => {
    assert.deepEqual(americanFlagSort([0, 0, 0]), [0, 0, 0]);
  });

  it('handles multi-digit values', () => {
    assert.deepEqual(americanFlagSort([170, 45, 75, 90, 802, 24, 2, 66]), [2, 24, 45, 66, 75, 90, 170, 802]);
  });

  it('does not mutate original', () => {
    const arr = [3, 1, 2];
    americanFlagSort(arr);
    assert.deepEqual(arr, [3, 1, 2]);
  });
});
