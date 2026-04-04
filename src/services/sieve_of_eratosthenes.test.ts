import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { sieve } from "./sieve_of_eratosthenes.ts";

describe("sieve", () => {
  it("should find primes up to n", () => {
    assert.deepStrictEqual(sieve(10), [2, 3, 5, 7]);
    assert.deepStrictEqual(sieve(20), [2, 3, 5, 7, 11, 13, 17, 19]);
  });

  it("should return empty for n < 2", () => {
    assert.deepStrictEqual(sieve(1), []);
  });

  it("should handle n = 2", () => {
    assert.deepStrictEqual(sieve(2), [2]);
  });
});
