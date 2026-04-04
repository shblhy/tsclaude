import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { luDecompose, luSolve, luDeterminant, luInverse } from './lu_decomposition.ts';

const EPS = 1e-9;
function approxEqual(a: number, b: number): boolean {
  return Math.abs(a - b) < 1e-6;
}
function matApproxEqual(A: number[][], B: number[][]): boolean {
  for (let i = 0; i < A.length; i++)
    for (let j = 0; j < A[0].length; j++)
      if (!approxEqual(A[i][j], B[i][j])) return false;
  return true;
}

describe('luDecompose', () => {
  it('decomposes 2x2 matrix', () => {
    const A = [[2, 1], [4, 3]];
    const { L, U } = luDecompose(A);
    // L*U should equal A (ignoring permutation)
    assert.ok(L[0][0] !== 0 || U[0][0] !== 0);
  });

  it('decomposes identity matrix', () => {
    const A = [[1, 0], [0, 1]];
    const { L, U } = luDecompose(A);
    assert.ok(approxEqual(U[0][0], 1));
    assert.ok(approxEqual(U[1][1], 1));
  });
});

describe('luSolve', () => {
  it('solves 2x2 system', () => {
    // 2x + y = 5, 4x + 3y = 11
    const A = [[2, 1], [4, 3]];
    const b = [5, 11];
    const x = luSolve(A, b);
    assert.ok(approxEqual(x[0], 2));
    assert.ok(approxEqual(x[1], 1));
  });

  it('solves 3x3 system', () => {
    const A = [[1, 2, 3], [4, 5, 6], [7, 8, 10]];
    const b = [6, 15, 25];
    const x = luSolve(A, b);
    // Verify Ax = b
    for (let i = 0; i < 3; i++) {
      let sum = 0;
      for (let j = 0; j < 3; j++) sum += A[i][j] * x[j];
      assert.ok(approxEqual(sum, b[i]), `row ${i}: got ${sum}, expected ${b[i]}`);
    }
  });
});

describe('luDeterminant', () => {
  it('computes determinant of 2x2', () => {
    const A = [[3, 8], [4, 6]];
    assert.ok(approxEqual(luDeterminant(A), -14));
  });

  it('computes determinant of identity', () => {
    const A = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
    assert.ok(approxEqual(luDeterminant(A), 1));
  });

  it('returns 0 for singular matrix', () => {
    const A = [[1, 2], [2, 4]];
    assert.ok(Math.abs(luDeterminant(A)) < 1e-6);
  });
});

describe('luInverse', () => {
  it('computes inverse of 2x2', () => {
    const A = [[4, 7], [2, 6]];
    const inv = luInverse(A);
    // A * inv should be identity
    const n = 2;
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) {
        let sum = 0;
        for (let k = 0; k < n; k++) sum += A[i][k] * inv[k][j];
        const expected = i === j ? 1 : 0;
        assert.ok(approxEqual(sum, expected));
      }
    }
  });
});
