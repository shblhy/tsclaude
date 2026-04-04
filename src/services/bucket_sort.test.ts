import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { bucketSort } from './bucket_sort.js';

describe('bucketSort', () => {
  it('sorts an empty array', () => {
    assert.deepEqual(bucketSort([]), []);
  });

  it('sorts a single element', () => {
    assert.deepEqual(bucketSort([0.5]), [0.5]);
  });

  it('sorts floats in [0, 1)', () => {
    const result = bucketSort([0.9, 0.2, 0.5, 0.1, 0.8]);
    assert.deepEqual(result, [0.1, 0.2, 0.5, 0.8, 0.9]);
  });

  it('sorts array with duplicates', () => {
    const result = bucketSort([0.5, 0.3, 0.5, 0.1]);
    assert.deepEqual(result, [0.1, 0.3, 0.5, 0.5]);
  });

  it('sorts all zeros', () => {
    assert.deepEqual(bucketSort([0, 0, 0]), [0, 0, 0]);
  });

  it('sorts values close to 1', () => {
    const result = bucketSort([0.99, 0.98, 0.97]);
    assert.deepEqual(result, [0.97, 0.98, 0.99]);
  });

  it('handles custom bucket count', () => {
    const result = bucketSort([0.9, 0.2, 0.5, 0.1, 0.8], 3);
    assert.deepEqual(result, [0.1, 0.2, 0.5, 0.8, 0.9]);
  });

  it('does not mutate original array', () => {
    const arr = [0.3, 0.1, 0.2];
    bucketSort(arr);
    assert.deepEqual(arr, [0.3, 0.1, 0.2]);
  });
});
