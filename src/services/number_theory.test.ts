import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { gcd, lcm, isPrime, sieve, primeFactors, modPow, eulerTotient } from './number_theory.ts';

describe('gcd', () => {
  it('gcd(12, 8) = 4', () => assert.equal(gcd(12, 8), 4));
  it('gcd(17, 13) = 1', () => assert.equal(gcd(17, 13), 1));
  it('gcd with 0', () => assert.equal(gcd(0, 5), 5));
  it('handles negatives', () => assert.equal(gcd(-12, 8), 4));
});

describe('lcm', () => {
  it('lcm(4, 6) = 12', () => assert.equal(lcm(4, 6), 12));
  it('lcm(7, 3) = 21', () => assert.equal(lcm(7, 3), 21));
});

describe('isPrime', () => {
  it('small primes', () => [2,3,5,7,11,13].forEach(p => assert.equal(isPrime(p), true)));
  it('not prime: 0, 1, 4, 9', () => [0,1,4,9].forEach(n => assert.equal(isPrime(n), false)));
});

describe('sieve', () => {
  it('primes up to 20', () => {
    assert.deepEqual(sieve(20), [2, 3, 5, 7, 11, 13, 17, 19]);
  });
});

describe('primeFactors', () => {
  it('12 = 2*2*3', () => assert.deepEqual(primeFactors(12), [2, 2, 3]));
  it('prime returns itself', () => assert.deepEqual(primeFactors(13), [13]));
  it('36 = 2*2*3*3', () => assert.deepEqual(primeFactors(36), [2, 2, 3, 3]));
});

describe('modPow', () => {
  it('2^10 mod 1000 = 24', () => assert.equal(modPow(2, 10, 1000), 24));
  it('3^0 mod 7 = 1', () => assert.equal(modPow(3, 0, 7), 1));
  it('5^3 mod 13 = 8', () => assert.equal(modPow(5, 3, 13), 8));
});

describe('eulerTotient', () => {
  it('phi(1) = 1', () => assert.equal(eulerTotient(1), 1));
  it('phi(prime p) = p-1', () => assert.equal(eulerTotient(7), 6));
  it('phi(12) = 4', () => assert.equal(eulerTotient(12), 4));
});
