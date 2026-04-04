import { strict as assert } from "assert";
import { test } from "node:test";
import {
  dirichletConvolve,
  mobiusFunction,
  eulerTotient,
  jordanTotient,
  liouvilleFunction,
  mangoldtFunction,
} from "./dirichlet_convolution.js";

test("dirichletConvolve of 1*1 gives divisor count", () => {
  // (1 * 1)(n) = sum_{d|n} 1 = d(n) divisor count
  const ones = Array.from({ length: 13 }, (_, i) => (i === 0 ? 0 : 1));
  const d = dirichletConvolve(ones, ones);
  assert.strictEqual(d[1], 1);
  assert.strictEqual(d[6], 4); // divisors of 6: 1,2,3,6
  assert.strictEqual(d[12], 6); // divisors of 12: 1,2,3,4,6,12
});

test("mobiusFunction returns correct values", () => {
  const mu = mobiusFunction(30);
  assert.strictEqual(mu[1], 1);
  assert.strictEqual(mu[2], -1);
  assert.strictEqual(mu[4], 0); // 4 = 2^2
  assert.strictEqual(mu[6], 1); // 6 = 2*3, 2 primes => (-1)^2 = 1
  assert.strictEqual(mu[30], -1); // 30 = 2*3*5, 3 primes => (-1)^3 = -1
});

test("eulerTotient computes phi correctly", () => {
  const phi = eulerTotient(12);
  assert.strictEqual(phi[1], 1);
  assert.strictEqual(phi[6], 2); // phi(6)=2
  assert.strictEqual(phi[12], 4); // phi(12)=4
  assert.strictEqual(phi[7], 6); // phi(7)=6 (prime)
});

test("sum of phi equals triangular number", () => {
  // sum_{d|n} phi(d) = n
  const phi = eulerTotient(10);
  // Verify sum of phi(d) for d|6 equals 6
  const divs6 = [1, 2, 3, 6];
  const s = divs6.reduce((acc, d) => acc + phi[d], 0);
  assert.strictEqual(s, 6);
});

test("jordanTotient J_2 computes correctly", () => {
  // J_2(p) = p^2 - 1 for prime p
  const j2 = jordanTotient(10, 2);
  assert.strictEqual(j2[2], 3); // 2^2 - 1 = 3
  assert.strictEqual(j2[3], 8); // 3^2 - 1 = 8
  assert.strictEqual(j2[1], 1);
});

test("liouvilleFunction returns correct values", () => {
  const lambda = liouvilleFunction(12);
  assert.strictEqual(lambda[1], 1);
  assert.strictEqual(lambda[2], -1); // 2^1 => (-1)^1
  assert.strictEqual(lambda[4], 1);  // 2^2 => (-1)^2
  assert.strictEqual(lambda[6], 1);  // 2*3 => (-1)^2
  assert.strictEqual(lambda[8], -1); // 2^3 => (-1)^3
});

test("mangoldtFunction returns log(p) for prime powers", () => {
  const Lambda = mangoldtFunction(16);
  assert.ok(Math.abs(Lambda[2] - Math.log(2)) < 1e-10);
  assert.ok(Math.abs(Lambda[4] - Math.log(2)) < 1e-10); // 2^2
  assert.ok(Math.abs(Lambda[9] - Math.log(3)) < 1e-10); // 3^2
  assert.strictEqual(Lambda[6], 0); // not prime power
  assert.strictEqual(Lambda[1], 0);
});
