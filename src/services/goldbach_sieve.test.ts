import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { linearSieve, goldbachPartition, allGoldbachPartitions, verifyGoldbach, primeGaps, countPrimes } from './goldbach_sieve.js';

describe('GoldbachSieve', () => {
  it('linear sieve finds primes up to 20', () => {
    const { primes } = linearSieve(20);
    assert.deepEqual(primes, [2, 3, 5, 7, 11, 13, 17, 19]);
  });

  it('counts primes correctly', () => {
    assert.equal(countPrimes(10), 4); // 2,3,5,7
    assert.equal(countPrimes(100), 25);
  });

  it('goldbachPartition finds partition for 4', () => {
    const p = goldbachPartition(4);
    assert.ok(p);
    assert.equal(p[0] + p[1], 4);
  });

  it('goldbachPartition finds partition for 28', () => {
    const p = goldbachPartition(28);
    assert.ok(p);
    assert.equal(p![0] + p![1], 28);
  });

  it('goldbachPartition returns null for odd numbers', () => {
    assert.equal(goldbachPartition(7), null);
  });

  it('allGoldbachPartitions finds all pairs for 28', () => {
    const partitions = allGoldbachPartitions(28);
    assert.ok(partitions.length >= 1);
    for (const [a, b] of partitions) {
      assert.equal(a + b, 28);
    }
  });

  it('verifies Goldbach for all evens up to 100', () => {
    assert.ok(verifyGoldbach(100));
  });

  it('primeGaps shows gap of 2 between 3 and 5', () => {
    const gaps = primeGaps(10);
    const gap3 = gaps.find(g => g.prime === 3);
    assert.equal(gap3?.gap, 2);
  });

  it('spf table is correct', () => {
    const { spf } = linearSieve(20);
    assert.equal(spf[12], 2); // 12 = 2*6
    assert.equal(spf[15], 3); // 15 = 3*5
  });
});
