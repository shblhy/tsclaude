import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { bitonicSort, bitonicSortAscending } from './bitonic_sort.js';

describe('bitonicSort', () => {
  it('sorts array of power-of-two length ascending', () => {
    assert.deepEqual(bitonicSort([3, 7, 4, 8, 6, 2, 1, 5], true), [1, 2, 3, 4, 5, 6, 7, 8]);
  });

  it('sorts array of power-of-two length descending', () => {
    assert.deepEqual(bitonicSort([3, 7, 4, 8, 6, 2, 1, 5], false), [8, 7, 6, 5, 4, 3, 2, 1]);
  });

  it('handles array of length 1', () => {
    assert.deepEqual(bitonicSort([42], true), [42]);
  });

  it('handles array of length 2', () => {
    assert.deepEqual(bitonicSort([5, 3], true), [3, 5]);
  });

  it('handles array of length 4', () => {
    assert.deepEqual(bitonicSort([4, 2, 3, 1], true), [1, 2, 3, 4]);
  });

  it('handles duplicates', () => {
    assert.deepEqual(bitonicSort([3, 1, 3, 1, 2, 2, 4, 4], true), [1, 1, 2, 2, 3, 3, 4, 4]);
  });

  it('handles already sorted', () => {
    assert.deepEqual(bitonicSort([1, 2, 3, 4, 5, 6, 7, 8], true), [1, 2, 3, 4, 5, 6, 7, 8]);
  });
});

describe('bitonicSortAscending', () => {
  it('sorts arbitrary length arrays by padding', () => {
    const result = bitonicSortAscending([5, 3, 1, 4, 2]);
    assert.deepEqual(result, [1, 2, 3, 4, 5]);
  });

  it('handles single element', () => {
    assert.deepEqual(bitonicSortAscending([7]), [7]);
  });

  it('handles empty array', () => {
    assert.deepEqual(bitonicSortAscending([]), []);
  });
});
