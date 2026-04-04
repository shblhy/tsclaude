import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { linearSieve, eulerPhi, mobiusFunction } from './linear_sieve.js';

test('linearSieve: primes up to 10', () => {
  const { primes } = linearSieve(10);
  assert.deepStrictEqual(primes, [2, 3, 5, 7]);
});

test('linearSieve: primes up to 30', () => {
  const { primes } = linearSieve(30);
  assert.deepStrictEqual(primes, [2, 3, 5, 7, 11, 13, 17, 19, 23, 29]);
});

test('linearSieve: isPrime array', () => {
  const { isPrime } = linearSieve(10);
  assert.strictEqual(isPrime[2], true);
  assert.strictEqual(isPrime[4], false);
  assert.strictEqual(isPrime[7], true);
  assert.strictEqual(isPrime[9], false);
});

test('eulerPhi: known values', () => {
  const phi = eulerPhi(12);
  // phi(1)=1, phi(2)=1, phi(3)=2, phi(4)=2, phi(5)=4, phi(6)=2, phi(7)=6, phi(8)=4, phi(9)=6, phi(10)=4, phi(11)=10, phi(12)=4
  assert.strictEqual(phi[1], 1);
  assert.strictEqual(phi[2], 1);
  assert.strictEqual(phi[6], 2);
  assert.strictEqual(phi[12], 4);
});

test('mobiusFunction: known values', () => {
  const mu = mobiusFunction(10);
  // mu(1)=1, mu(2)=-1, mu(3)=-1, mu(4)=0, mu(5)=-1, mu(6)=1
  assert.strictEqual(mu[1], 1);
  assert.strictEqual(mu[2], -1);
  assert.strictEqual(mu[4], 0); // 4 = 2^2, has square factor
  assert.strictEqual(mu[6], 1); // 6 = 2*3, squarefree, 2 prime factors
});

test('linearSieve: count primes up to 100', () => {
  const { primes } = linearSieve(100);
  assert.strictEqual(primes.length, 25); // π(100) = 25
});
