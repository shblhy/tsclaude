import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { ModularInverseTable, CombinationTable } from './modular_inverse_table.js';

describe('ModularInverseTable', () => {
  const MOD = 1_000_000_007;
  const table = new ModularInverseTable(100, MOD);

  it('inv(1) = 1', () => {
    assert.equal(table.get(1), 1);
  });

  it('i * inv(i) ≡ 1 (mod p)', () => {
    for (const i of [2, 3, 5, 7, 10, 50, 100]) {
      assert.equal(BigInt(i) * BigInt(table.get(i)) % BigInt(MOD), 1n);
    }
  });

  it('divide computes modular fraction', () => {
    // 6/3 mod p = 2
    assert.equal(table.divide(6, 3), 2);
    // 10/5 mod p = 2
    assert.equal(table.divide(10, 5), 2);
  });

  it('computeInverse works for large primes', () => {
    const inv7 = table.computeInverse(7);
    assert.equal(BigInt(7) * BigInt(inv7) % BigInt(MOD), 1n);
  });
});

describe('CombinationTable', () => {
  const ct = new CombinationTable(100);

  it('C(n,0) = 1', () => {
    assert.equal(ct.C(10, 0), 1);
    assert.equal(ct.C(0, 0), 1);
  });

  it('C(n,1) = n', () => {
    assert.equal(ct.C(10, 1), 10);
  });

  it('C(n,n) = 1', () => {
    assert.equal(ct.C(5, 5), 1);
  });

  it('C(5,2) = 10', () => {
    assert.equal(ct.C(5, 2), 10);
  });

  it('C(10,3) = 120', () => {
    assert.equal(ct.C(10, 3), 120);
  });

  it('P(5,2) = 20', () => {
    assert.equal(ct.P(5, 2), 20);
  });

  it('C(k>n) = 0', () => {
    assert.equal(ct.C(3, 5), 0);
  });
});
