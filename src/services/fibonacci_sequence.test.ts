import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { fibonacciSequence, lucasSequence, generalizedFibonacci, fibonacciMod } from './fibonacci_sequence.js';

describe('FibonacciSequence', () => {
  it('generates standard fibonacci sequence', () => {
    const seq = fibonacciSequence(10);
    assert.deepEqual(seq, [0, 1, 1, 2, 3, 5, 8, 13, 21, 34]);
  });

  it('generates lucas sequence (2, 1, 3, 4, 7, ...)', () => {
    const seq = lucasSequence(7);
    assert.deepEqual(seq, [2, 1, 3, 4, 7, 11, 18]);
  });

  it('generates generalized fibonacci with custom seeds', () => {
    const seq = generalizedFibonacci(3, 5, 6);
    assert.deepEqual(seq, [3, 5, 8, 13, 21, 34]);
  });

  it('computes fibonacci mod large prime', () => {
    const MOD = 1_000_000_007n;
    // fib(50) = 12586269025
    const f50 = fibonacciMod(50n, MOD);
    assert.equal(f50, 12586269025n % MOD);
  });
});
