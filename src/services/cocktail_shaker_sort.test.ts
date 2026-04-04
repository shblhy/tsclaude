import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { cocktailShakerSort } from './cocktail_shaker_sort.js';

describe('cocktailShakerSort', () => {
  it('sorts basic array', () => {
    assert.deepEqual(cocktailShakerSort([5, 3, 1, 4, 2]), [1, 2, 3, 4, 5]);
  });

  it('handles empty array', () => {
    assert.deepEqual(cocktailShakerSort([]), []);
  });

  it('handles single element', () => {
    assert.deepEqual(cocktailShakerSort([42]), [42]);
  });

  it('handles two elements', () => {
    assert.deepEqual(cocktailShakerSort([2, 1]), [1, 2]);
    assert.deepEqual(cocktailShakerSort([1, 2]), [1, 2]);
  });

  it('handles already sorted array', () => {
    assert.deepEqual(cocktailShakerSort([1, 2, 3, 4, 5]), [1, 2, 3, 4, 5]);
  });

  it('handles reverse sorted array', () => {
    assert.deepEqual(cocktailShakerSort([5, 4, 3, 2, 1]), [1, 2, 3, 4, 5]);
  });

  it('handles duplicates', () => {
    assert.deepEqual(cocktailShakerSort([3, 1, 4, 1, 5, 9, 2, 6, 5, 3]), [1, 1, 2, 3, 3, 4, 5, 5, 6, 9]);
  });

  it('handles all same elements', () => {
    assert.deepEqual(cocktailShakerSort([7, 7, 7, 7]), [7, 7, 7, 7]);
  });

  it('handles negative numbers', () => {
    assert.deepEqual(cocktailShakerSort([-3, 1, -1, 0, 2]), [-3, -1, 0, 1, 2]);
  });

  it('does not mutate original array', () => {
    const arr = [3, 1, 2];
    cocktailShakerSort(arr);
    assert.deepEqual(arr, [3, 1, 2]);
  });
});
