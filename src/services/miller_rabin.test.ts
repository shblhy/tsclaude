import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { millerRabin, isPrime } from './miller_rabin.js';

test('isPrime: small primes', () => {
  assert.strictEqual(isPrime(2), true);
  assert.strictEqual(isPrime(3), true);
  assert.strictEqual(isPrime(5), true);
  assert.strictEqual(isPrime(7), true);
  assert.strictEqual(isPrime(11), true);
  assert.strictEqual(isPrime(13), true);
});

test('isPrime: small composites', () => {
  assert.strictEqual(isPrime(1), false);
  assert.strictEqual(isPrime(4), false);
  assert.strictEqual(isPrime(6), false);
  assert.strictEqual(isPrime(9), false);
  assert.strictEqual(isPrime(15), false);
  assert.strictEqual(isPrime(25), false);
});

test('isPrime: larger primes', () => {
  assert.strictEqual(isPrime(97), true);
  assert.strictEqual(isPrime(101), true);
  assert.strictEqual(isPrime(997), true);
  assert.strictEqual(isPrime(7919), true);
});

test('isPrime: larger composites', () => {
  assert.strictEqual(isPrime(100), false);
  assert.strictEqual(isPrime(561), false); // Carmichael number
  assert.strictEqual(isPrime(1729), false); // Hardy-Ramanujan, Carmichael
});

test('millerRabin: deterministic for numbers < 3.2e18', () => {
  // Large prime
  assert.strictEqual(millerRabin(BigInt('999999999999999877')), true);
  // Large composite
  assert.strictEqual(millerRabin(BigInt('999999999999999878')), false);
});

test('isPrime: edge cases', () => {
  assert.strictEqual(isPrime(0), false);
  assert.strictEqual(isPrime(-1), false);
  assert.strictEqual(isPrime(2), true);
});
