import { test } from "node:test";
import assert from "node:assert/strict";
import { pollardRho, factorize, isPrime } from "./pollard_rho_factorization.js";

test("isPrime identifies primes", () => {
  assert.ok(isPrime(2));
  assert.ok(isPrime(3));
  assert.ok(isPrime(13));
  assert.ok(isPrime(97));
  assert.ok(!isPrime(1));
  assert.ok(!isPrime(4));
  assert.ok(!isPrime(100));
});

test("pollardRho finds factor of composite", () => {
  const f = pollardRho(15);
  assert.ok(f > 1 && f < 15 && 15 % f === 0);
  const f2 = pollardRho(35);
  assert.ok(f2 > 1 && f2 < 35 && 35 % f2 === 0);
});

test("factorize small numbers", () => {
  const f12 = factorize(12).sort((a,b) => a-b);
  assert.deepStrictEqual(f12, [2, 2, 3]);
  const f30 = factorize(30).sort((a,b) => a-b);
  assert.deepStrictEqual(f30, [2, 3, 5]);
});

test("factorize prime returns itself", () => {
  assert.deepStrictEqual(factorize(7), [7]);
  assert.deepStrictEqual(factorize(13), [13]);
});

test("factorize 1 returns empty", () => {
  assert.deepStrictEqual(factorize(1), []);
});

test("factorize larger number", () => {
  const fs = factorize(360).sort((a,b) => a-b);
  assert.deepStrictEqual(fs, [2, 2, 2, 3, 3, 5]);
});
