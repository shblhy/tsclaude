import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { ntt, intt, polyMultiplyMod } from "./number_theoretic_transform.js";

describe("NumberTheoreticTransform", () => {
  it("multiplies polynomials with exact integer results", () => {
    // (1 + 2x) * (3 + 4x) = 3 + 10x + 8x^2 (mod p)
    const MOD = 998244353;
    const result = polyMultiplyMod([1, 2], [3, 4], MOD);
    assert.equal(result[0], 3);
    assert.equal(result[1], 10);
    assert.equal(result[2], 8);
  });

  it("handles polynomial with large coefficients", () => {
    const MOD = 998244353;
    // (100000 + 200000x) * (300000 + 400000x)
    // = 30000000000 + 100000000000x + 80000000000x^2 (mod p)
    const a = [100000, 200000];
    const b = [300000, 400000];
    const result = polyMultiplyMod(a, b, MOD);
    assert.equal(result[0], (100000 * 300000) % MOD);
    assert.equal(result[1], (100000 * 400000 + 200000 * 300000) % MOD);
    assert.equal(result[2], (200000 * 400000) % MOD);
  });

  it("multiplies unit polynomials", () => {
    const MOD = 998244353;
    const result = polyMultiplyMod([1, 1, 1], [1, 1], MOD);
    assert.equal(result[0], 1);
    assert.equal(result[1], 2);
    assert.equal(result[2], 2);
    assert.equal(result[3], 1);
  });
});
