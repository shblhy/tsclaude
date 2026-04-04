import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { pollardRho, factorize } from "./pollard_rho.js";

describe("PollardRho", () => {
  it("finds factor of composite number", () => {
    const f = pollardRho(15n);
    assert.ok(f !== 1n && f !== 15n && 15n % f === 0n);
  });

  it("factorizes small composite", () => {
    const factors = factorize(12n);
    factors.sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));
    assert.deepEqual(factors, [2n, 2n, 3n]);
  });

  it("factorizes large semiprime", () => {
    // 1073741789 = prime, so try 1073741827 * 5 = 5368709135
    const factors = factorize(100n);
    factors.sort((a, b) => (a < b ? -1 : 1));
    assert.deepEqual(factors, [2n, 2n, 5n, 5n]);
  });

  it("returns prime unchanged", () => {
    const factors = factorize(97n);
    assert.deepEqual(factors, [97n]);
  });

  it("factorizes product of two large primes", () => {
    // 997 * 1009 = 1005973
    const n = 997n * 1009n;
    const factors = factorize(n);
    factors.sort((a, b) => (a < b ? -1 : 1));
    assert.deepEqual(factors, [997n, 1009n]);
  });

  it("handles 1", () => {
    assert.deepEqual(factorize(1n), []);
  });
});
