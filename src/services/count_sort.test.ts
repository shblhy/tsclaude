import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { countSort, radixSort, bucketSort } from './count_sort.ts';

describe('countSort', () => {
  it('sorts array of non-negative integers', () => {
    assert.deepEqual(countSort([4, 2, 2, 8, 3, 3, 1]), [1, 2, 2, 3, 3, 4, 8]);
  });

  it('handles negative integers', () => {
    assert.deepEqual(countSort([-3, 0, 2, -1, 1]), [-3, -1, 0, 1, 2]);
  });

  it('returns empty for empty input', () => {
    assert.deepEqual(countSort([]), []);
  });

  it('single element', () => {
    assert.deepEqual(countSort([42]), [42]);
  });

  it('already sorted array', () => {
    assert.deepEqual(countSort([1, 2, 3, 4, 5]), [1, 2, 3, 4, 5]);
  });
});

describe('radixSort', () => {
  it('sorts multi-digit numbers', () => {
    assert.deepEqual(radixSort([170, 45, 75, 90, 802, 24, 2, 66]),
      [2, 24, 45, 66, 75, 90, 170, 802]);
  });

  it('handles empty array', () => {
    assert.deepEqual(radixSort([]), []);
  });
});

describe('bucketSort', () => {
  it('sorts floating point values', () => {
    const arr = [0.9, 0.1, 0.5, 0.3, 0.7];
    assert.deepEqual(bucketSort(arr), [0.1, 0.3, 0.5, 0.7, 0.9]);
  });

  it('handles integers', () => {
    const result = bucketSort([5, 2, 8, 1, 9]);
    assert.deepEqual(result, [1, 2, 5, 8, 9]);
  });
});
