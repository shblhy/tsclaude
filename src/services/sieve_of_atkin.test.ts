import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { SieveOfAtkin } from "./sieve_of_atkin.js";

describe("SieveOfAtkin", () => {
  it("finds primes up to 30", () => {
    const soa = new SieveOfAtkin(30);
    assert.deepEqual(soa.getPrimes(), [2, 3, 5, 7, 11, 13, 17, 19, 23, 29]);
  });

  it("finds primes up to 10", () => {
    const soa = new SieveOfAtkin(10);
    assert.deepEqual(soa.getPrimes(), [2, 3, 5, 7]);
  });

  it("handles limit 2", () => {
    const soa = new SieveOfAtkin(2);
    assert.deepEqual(soa.getPrimes(), [2]);
  });

  it("handles limit 1", () => {
    const soa = new SieveOfAtkin(1);
    assert.deepEqual(soa.getPrimes(), []);
  });

  it("count of primes up to 100 is 25", () => {
    const soa = new SieveOfAtkin(100);
    assert.equal(soa.getPrimes().length, 25);
  });

  it("isPrime works correctly", () => {
    const soa = new SieveOfAtkin(50);
    assert.equal(soa.isPrime(2), true);
    assert.equal(soa.isPrime(17), true);
    assert.equal(soa.isPrime(4), false);
    assert.equal(soa.isPrime(49), false);
  });
});
