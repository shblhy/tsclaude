import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { segmentedSieve, primesInRange, countPrimesUpTo } from "./segmented_sieve.js";

describe("SegmentedSieve", () => {
  it("finds primes up to 30", () => {
    const primes = segmentedSieve(30);
    assert.deepEqual(primes, [2, 3, 5, 7, 11, 13, 17, 19, 23, 29]);
  });

  it("finds primes up to 2", () => {
    assert.deepEqual(segmentedSieve(2), [2]);
  });

  it("finds primes up to 1 (empty)", () => {
    assert.deepEqual(segmentedSieve(1), []);
  });

  it("primesInRange [10, 30]", () => {
    const primes = primesInRange(10, 30);
    assert.deepEqual(primes, [11, 13, 17, 19, 23, 29]);
  });

  it("primesInRange [1, 10]", () => {
    assert.deepEqual(primesInRange(1, 10), [2, 3, 5, 7]);
  });

  it("primesInRange with single prime", () => {
    assert.deepEqual(primesInRange(7, 7), [7]);
  });

  it("primesInRange [14, 16] has no primes", () => {
    assert.deepEqual(primesInRange(14, 16), []);
  });

  it("countPrimesUpTo matches known values (π(100)=25)", () => {
    assert.equal(countPrimesUpTo(100), 25);
  });

  it("countPrimesUpTo(1000) = 168", () => {
    assert.equal(countPrimesUpTo(1000), 168);
  });

  it("segmentedSieve matches simple sieve for n=200", () => {
    const seg = segmentedSieve(200);
    // All results should be prime (spot check)
    function isPrime(n: number) {
      if (n < 2) return false;
      for (let i = 2; i * i <= n; i++) if (n % i === 0) return false;
      return true;
    }
    for (const p of seg) assert.ok(isPrime(p));
    assert.equal(seg.length, countPrimesUpTo(200));
  });
});
