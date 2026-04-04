import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { NumberOfDivisors } from "./number_of_divisors.js";

describe("NumberOfDivisors", () => {
  it("counts divisors of 12", () => {
    const nd = new NumberOfDivisors();
    assert.equal(nd.count(12), 6); // 1,2,3,4,6,12
  });

  it("counts divisors of prime", () => {
    const nd = new NumberOfDivisors();
    assert.equal(nd.count(13), 2);
    assert.equal(nd.count(7), 2);
  });

  it("counts divisors of 1", () => {
    const nd = new NumberOfDivisors();
    assert.equal(nd.count(1), 1);
  });

  it("lists divisors of 24", () => {
    const nd = new NumberOfDivisors();
    assert.deepEqual(nd.getDivisors(24), [1, 2, 3, 4, 6, 8, 12, 24]);
  });

  it("computes divisor sum sigma(12) = 28", () => {
    const nd = new NumberOfDivisors();
    assert.equal(nd.sigma(12), 28); // 1+2+3+4+6+12=28
  });

  it("sieve up to N counts divisors for all numbers", () => {
    const nd = new NumberOfDivisors();
    const counts = nd.sieve(10);
    assert.deepEqual(counts, [0, 1, 2, 2, 3, 2, 4, 2, 4, 3, 4]);
  });
});
