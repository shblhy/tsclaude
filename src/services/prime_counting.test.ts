import { strict as assert } from "assert";
import { test } from "node:test";
import {
  countPrimesUpTo,
  lucyDpPrimeCounting,
  nthPrime,
} from "./prime_counting.js";

test("countPrimesUpTo basic values", () => {
  assert.strictEqual(countPrimesUpTo(10), 4); // 2,3,5,7
  assert.strictEqual(countPrimesUpTo(1), 0);
  assert.strictEqual(countPrimesUpTo(2), 1);
  assert.strictEqual(countPrimesUpTo(100), 25);
});

test("countPrimesUpTo larger values", () => {
  assert.strictEqual(countPrimesUpTo(1000), 168);
  assert.strictEqual(countPrimesUpTo(10000), 1229);
});

test("lucyDpPrimeCounting gives pi(n) for various n", () => {
  // Lucy_Hedgehog's DP sieve - counts primes up to n in O(n^(2/3))
  assert.strictEqual(lucyDpPrimeCounting(10), 4);
  assert.strictEqual(lucyDpPrimeCounting(100), 25);
  assert.strictEqual(lucyDpPrimeCounting(1000), 168);
});

test("lucyDpPrimeCounting returns map of prime counts", () => {
  const result = lucyDpPrimeCounting(20);
  assert.strictEqual(result, 8); // primes: 2,3,5,7,11,13,17,19
});

test("nthPrime finds the n-th prime", () => {
  assert.strictEqual(nthPrime(1), 2);
  assert.strictEqual(nthPrime(2), 3);
  assert.strictEqual(nthPrime(4), 7);
  assert.strictEqual(nthPrime(10), 29);
  assert.strictEqual(nthPrime(25), 97);
});
