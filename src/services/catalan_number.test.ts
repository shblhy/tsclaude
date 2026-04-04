import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { CatalanNumber } from './catalan_number.js';

describe('CatalanNumber', () => {
  it('computes first few catalan numbers', () => {
    // C(0)=1, C(1)=1, C(2)=2, C(3)=5, C(4)=14, C(5)=42
    assert.equal(CatalanNumber.get(0), 1n);
    assert.equal(CatalanNumber.get(1), 1n);
    assert.equal(CatalanNumber.get(2), 2n);
    assert.equal(CatalanNumber.get(3), 5n);
    assert.equal(CatalanNumber.get(4), 14n);
    assert.equal(CatalanNumber.get(5), 42n);
  });

  it('computes larger catalan number', () => {
    assert.equal(CatalanNumber.get(10), 16796n);
    assert.equal(CatalanNumber.get(15), 9694845n);
  });

  it('generates range of catalan numbers', () => {
    const nums = CatalanNumber.range(6);
    assert.deepEqual(nums, [1n, 1n, 2n, 5n, 14n, 42n, 132n]);
  });

  it('checks uses: valid parenthesizations', () => {
    // Number of ways to parenthesize n+1 factors = C(n)
    // For n=3: C(3)=5 ways to parenthesize 4 factors
    assert.equal(CatalanNumber.get(3), 5n);
  });
});
