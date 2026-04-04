import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { factorize, factorizeMap, smallestPrimeFactor, sieveSmallestPrimeFactor } from './prime_factorization.js';

describe('factorize', () => {
  it('factorizes a prime', () => {
    assert.deepEqual(factorize(7), [7]);
  });

  it('factorizes a composite', () => {
    assert.deepEqual(factorize(12), [2, 2, 3]);
  });

  it('factorizes 1', () => {
    assert.deepEqual(factorize(1), []);
  });

  it('factorizes a large number', () => {
    assert.deepEqual(factorize(360), [2, 2, 2, 3, 3, 5]);
  });

  it('factorizes a perfect square', () => {
    assert.deepEqual(factorize(49), [7, 7]);
  });
});

describe('factorizeMap', () => {
  it('returns factor -> exponent map', () => {
    assert.deepEqual(factorizeMap(12), new Map([[2, 2], [3, 1]]));
  });

  it('returns empty map for 1', () => {
    assert.deepEqual(factorizeMap(1), new Map());
  });

  it('returns single entry for prime', () => {
    assert.deepEqual(factorizeMap(13), new Map([[13, 1]]));
  });
});

describe('smallestPrimeFactor', () => {
  it('returns the smallest prime factor', () => {
    assert.equal(smallestPrimeFactor(12), 2);
    assert.equal(smallestPrimeFactor(15), 3);
    assert.equal(smallestPrimeFactor(7), 7);
  });
});

describe('sieveSmallestPrimeFactor', () => {
  it('builds SPF sieve correctly', () => {
    const spf = sieveSmallestPrimeFactor(20);
    assert.equal(spf[2], 2);
    assert.equal(spf[12], 2);
    assert.equal(spf[15], 3);
    assert.equal(spf[7], 7);
  });
});
