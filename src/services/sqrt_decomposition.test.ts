import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { SqrtDecomposition } from './sqrt_decomposition.js';

describe('SqrtDecomposition', () => {
  it('builds and queries range sum', () => {
    const arr = [1, 2, 3, 4, 5, 6, 7, 8, 9];
    const sd = new SqrtDecomposition(arr);
    assert.equal(sd.query(0, 8), 45);
    assert.equal(sd.query(2, 5), 18);
  });

  it('updates element and reflects in queries', () => {
    const arr = [1, 2, 3, 4, 5];
    const sd = new SqrtDecomposition(arr);
    sd.update(2, 10);
    // arr becomes [1,2,10,4,5], sum[0..4]=22
    assert.equal(sd.query(0, 4), 22);
    assert.equal(sd.query(2, 3), 14);
  });

  it('handles single element queries', () => {
    const arr = [7, 8, 9];
    const sd = new SqrtDecomposition(arr);
    assert.equal(sd.query(1, 1), 8);
  });

  it('queries across block boundaries', () => {
    const arr = Array.from({ length: 10 }, (_, i) => i + 1); // [1..10]
    const sd = new SqrtDecomposition(arr);
    assert.equal(sd.query(3, 7), 4 + 5 + 6 + 7 + 8); // =30
  });
});
