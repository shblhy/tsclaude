import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { introSort } from './intro_sort.js';

describe('introSort', () => {
  it('sorts empty array', () => {
    assert.deepEqual(introSort([]), []);
  });

  it('sorts single element', () => {
    assert.deepEqual(introSort([1]), [1]);
  });

  it('sorts already sorted', () => {
    assert.deepEqual(introSort([1, 2, 3, 4, 5]), [1, 2, 3, 4, 5]);
  });

  it('sorts reverse sorted', () => {
    assert.deepEqual(introSort([5, 4, 3, 2, 1]), [1, 2, 3, 4, 5]);
  });

  it('sorts random array', () => {
    assert.deepEqual(introSort([3, 1, 4, 1, 5, 9, 2, 6]), [1, 1, 2, 3, 4, 5, 6, 9]);
  });

  it('sorts duplicates', () => {
    assert.deepEqual(introSort([2, 2, 1, 1, 3, 3]), [1, 1, 2, 2, 3, 3]);
  });

  it('does not mutate original', () => {
    const arr = [3, 1, 2];
    introSort(arr);
    assert.deepEqual(arr, [3, 1, 2]);
  });

  it('sorts with custom comparator', () => {
    assert.deepEqual(introSort([1, 3, 2], (a, b) => b - a), [3, 2, 1]);
  });

  it('sorts large array correctly', () => {
    const arr = Array.from({ length: 200 }, (_, i) => 200 - i);
    const result = introSort(arr);
    for (let i = 0; i < result.length - 1; i++) {
      assert.equal(result[i] <= result[i + 1], true);
    }
  });

  it('sorts strings', () => {
    assert.deepEqual(introSort(['banana', 'apple', 'cherry']), ['apple', 'banana', 'cherry']);
  });
});
