import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { quadraticSieve, trialDivision, factorize } from "./quadratic_sieve.js";

describe("trialDivision", () => {
  it("factors small numbers", () => {
    assert.deepEqual(trialDivision(12), [2, 2, 3]);
    assert.deepEqual(trialDivision(30), [2, 3, 5]);
    assert.deepEqual(trialDivision(1), []);
    assert.deepEqual(trialDivision(7), [7]);
  });
});

describe("quadraticSieve", () => {
  it("finds a non-trivial factor of composite numbers", () => {
    // 15 = 3 * 5
    const f = quadraticSieve(15);
    assert.ok(f !== 1 && f !== 15);
    assert.equal(15 % f, 0);
  });

  it("handles 35 = 5 * 7", () => {
    const f = quadraticSieve(35);
    assert.ok(f !== 1 && f !== 35);
    assert.equal(35 % f, 0);
  });

  it("handles 77 = 7 * 11", () => {
    const f = quadraticSieve(77);
    assert.ok(f !== 1 && f !== 77);
    assert.equal(77 % f, 0);
  });

  it("handles larger semiprime", () => {
    const f = quadraticSieve(1073);
    assert.ok(f !== 1 && f !== 1073);
    assert.equal(1073 % f, 0);
  });
});

describe("factorize", () => {
  it("returns prime factorization", () => {
    const factors = factorize(60);
    assert.deepEqual(factors.sort((a, b) => a - b), [2, 2, 3, 5]);
  });

  it("returns prime itself for prime input", () => {
    assert.deepEqual(factorize(17), [17]);
  });

  it("factors 1073 = 29 * 37", () => {
    const factors = factorize(1073).sort((a, b) => a - b);
    assert.deepEqual(factors, [29, 37]);
  });
});
