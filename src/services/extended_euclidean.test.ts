import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { ExtendedEuclidean } from "./extended_euclidean.js";

describe("ExtendedEuclidean", () => {
  it("computes gcd(48, 18) = 6", () => {
    const ee = new ExtendedEuclidean();
    const { gcd } = ee.compute(48, 18);
    assert.equal(gcd, 6);
  });

  it("satisfies Bezout identity ax + by = gcd", () => {
    const ee = new ExtendedEuclidean();
    const a = 35, b = 15;
    const { gcd, x, y } = ee.compute(a, b);
    assert.equal(a * x + b * y, gcd);
  });

  it("computes modular inverse", () => {
    const ee = new ExtendedEuclidean();
    // 3^{-1} mod 7 = 5 since 3*5=15=2*7+1
    assert.equal(ee.modInverse(3, 7), 5);
    assert.equal(ee.modInverse(5, 11), 9);
  });

  it("throws for non-coprime modular inverse", () => {
    const ee = new ExtendedEuclidean();
    assert.throws(() => ee.modInverse(4, 8), /no inverse/i);
  });

  it("handles gcd(0, n) = n", () => {
    const ee = new ExtendedEuclidean();
    assert.equal(ee.compute(0, 5).gcd, 5);
    assert.equal(ee.compute(7, 0).gcd, 7);
  });

  it("handles negative inputs", () => {
    const ee = new ExtendedEuclidean();
    const { gcd } = ee.compute(-12, 8);
    assert.equal(gcd, 4);
  });
});
