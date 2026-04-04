import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { strassenMultiply, matrixMultiply } from './strassen_matrix.js';

describe('strassenMultiply', () => {
  it('multiplies 2x2 matrices', () => {
    const A = [[1, 2], [3, 4]];
    const B = [[5, 6], [7, 8]];
    const result = strassenMultiply(A, B);
    const expected = matrixMultiply(A, B);
    assert.deepEqual(result, expected);
  });

  it('multiplies 4x4 matrices', () => {
    const A = [
      [1, 2, 3, 4],
      [5, 6, 7, 8],
      [9, 10, 11, 12],
      [13, 14, 15, 16],
    ];
    const B = [
      [1, 0, 0, 0],
      [0, 1, 0, 0],
      [0, 0, 1, 0],
      [0, 0, 0, 1],
    ];
    const result = strassenMultiply(A, B);
    assert.deepEqual(result, A);
  });

  it('handles identity matrix', () => {
    const I = [[1, 0], [0, 1]];
    const A = [[3, 7], [2, 5]];
    assert.deepEqual(strassenMultiply(A, I), A);
    assert.deepEqual(strassenMultiply(I, A), A);
  });

  it('handles zero matrix', () => {
    const Z = [[0, 0], [0, 0]];
    const A = [[3, 7], [2, 5]];
    assert.deepEqual(strassenMultiply(A, Z), Z);
  });
});

describe('matrixMultiply', () => {
  it('gives correct baseline result', () => {
    const A = [[1, 2], [3, 4]];
    const B = [[2, 0], [1, 2]];
    assert.deepEqual(matrixMultiply(A, B), [[4, 4], [10, 8]]);
  });
});
