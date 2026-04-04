import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { matrixChainOrder } from './matrix_chain.js';

describe('matrixChainOrder', () => {
  it('handles single matrix', () => {
    const result = matrixChainOrder([10, 20]);
    assert.equal(result.minOps, 0);
  });

  it('handles two matrices', () => {
    // A: 10x30, B: 30x5 => 10*30*5 = 1500
    const result = matrixChainOrder([10, 30, 5]);
    assert.equal(result.minOps, 1500);
  });

  it('computes minimum operations for chain of three', () => {
    // Classic example: A(10x30) B(30x5) C(5x60)
    // Option 1: (AB)C = 10*30*5 + 10*5*60 = 1500 + 3000 = 4500
    // Option 2: A(BC) = 30*5*60 + 10*30*60 = 9000 + 18000 = 27000
    const result = matrixChainOrder([10, 30, 5, 60]);
    assert.equal(result.minOps, 4500);
  });

  it('computes optimal parenthesization', () => {
    const result = matrixChainOrder([10, 30, 5, 60]);
    assert.ok(result.parenthesization.length > 0);
  });

  it('handles standard textbook example', () => {
    // p = [30, 35, 15, 5, 10, 20, 25]
    const result = matrixChainOrder([30, 35, 15, 5, 10, 20, 25]);
    assert.equal(result.minOps, 15125);
  });

  it('throws for invalid input', () => {
    assert.throws(() => matrixChainOrder([10]), /at least 2/);
  });
});
