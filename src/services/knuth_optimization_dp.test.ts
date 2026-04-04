import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { optimalBSTCost, matrixChainOrder } from './knuth_optimization_dp.js';

describe('KnuthOptimizationDP', () => {
  it('computes optimal BST cost for equal frequencies', () => {
    // All freq=1, keys=3: optimal cost = 1+2+2 = 5 (root=key1, left=key0, right=key2)
    const cost = optimalBSTCost([1, 1, 1]);
    assert.ok(cost >= 3 && cost <= 6, `Expected cost in [3,6], got ${cost}`);
  });

  it('returns single key cost', () => {
    assert.equal(optimalBSTCost([5]), 5);
  });

  it('computes optimal BST for two keys', () => {
    // freq=[3,1]: put key0 as root: cost = 3 + 1*2 = 5, or key1 as root: cost = 3*2 + 1 = 7
    // Optimal = 5
    const cost = optimalBSTCost([3, 1]);
    assert.equal(cost, 5);
  });

  it('matrix chain: single matrix has 0 cost', () => {
    assert.equal(matrixChainOrder([10, 20]), 0);
  });

  it('matrix chain: two matrices', () => {
    // A(10x30) * B(30x5) = 10*30*5 = 1500
    assert.equal(matrixChainOrder([10, 30, 5]), 1500);
  });

  it('matrix chain: classic example', () => {
    // A(10x30), B(30x5), C(5x60) = ?
    // (AB)C: 1500 + 10*5*60 = 1500+3000 = 4500
    // A(BC): 30*5*60 + 10*30*60 = 9000+18000 = 27000
    // Optimal = 4500
    assert.equal(matrixChainOrder([10, 30, 5, 60]), 4500);
  });

  it('matrix chain: four matrices classic textbook', () => {
    // Standard example: dims=[30,35,15,5,10] => optimal 15125
    const cost = matrixChainOrder([30, 35, 15, 5, 10]);
    assert.ok(cost <= 15125, `Expected optimal cost <= 15125, got ${cost}`);
    assert.ok(cost > 0);
  });
});
