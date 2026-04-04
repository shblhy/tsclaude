import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { MatrixExponentiation } from './matrix_exponentiation.js';

describe('MatrixExponentiation', () => {
  it('multiplies 2x2 matrices', () => {
    const a = [[1, 2], [3, 4]];
    const b = [[5, 6], [7, 8]];
    const result = MatrixExponentiation.multiply(a, b);
    assert.deepEqual(result, [[19, 22], [43, 50]]);
  });

  it('computes matrix power', () => {
    const m = [[1, 1], [1, 0]]; // Fibonacci matrix
    const result = MatrixExponentiation.power(m, 7);
    // power(fib_matrix, n)[0][1] = fib(n)
    assert.equal(result[0][0], 21); // fib(8)
    assert.equal(result[0][1], 13); // fib(7)
  });

  it('computes n-th Fibonacci using matrix exponentiation', () => {
    const fib = (n: number) => {
      if (n <= 1) return n;
      const m = [[1, 1], [1, 0]];
      const r = MatrixExponentiation.power(m, n - 1);
      return r[0][0];
    };
    assert.equal(fib(0), 0);
    assert.equal(fib(1), 1);
    assert.equal(fib(10), 55);
    assert.equal(fib(20), 6765);
  });

  it('identity matrix to any power is identity', () => {
    const id = [[1, 0], [0, 1]];
    const result = MatrixExponentiation.power(id, 100);
    assert.deepEqual(result, [[1, 0], [0, 1]]);
  });

  it('supports modular arithmetic', () => {
    const m = [[2, 0], [0, 2]];
    const result = MatrixExponentiation.powerMod(m, 10, 1000);
    // 2^10 = 1024, mod 1000 = 24
    assert.equal(result[0][0], 24);
    assert.equal(result[1][1], 24);
  });
});
