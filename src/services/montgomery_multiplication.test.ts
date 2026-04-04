import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { MontgomeryMul, montgomeryPowMod } from "./montgomery_multiplication.js";

describe("MontgomeryMul", () => {
  it("computes a*b mod n correctly", () => {
    const m = new MontgomeryMul(13);
    assert.equal(m.mulmod(6, 7), (6 * 7) % 13);
    assert.equal(m.mulmod(11, 11), (11 * 11) % 13);
  });

  it("handles edge cases", () => {
    const m = new MontgomeryMul(17);
    assert.equal(m.mulmod(0, 5), 0);
    assert.equal(m.mulmod(1, 16), 16);
    assert.equal(m.mulmod(16, 16), (16 * 16) % 17);
  });

  it("works for large odd modulus", () => {
    const m = new MontgomeryMul(1000000007);
    const a = 999999999;
    const b = 999999998;
    const expected = (BigInt(a) * BigInt(b)) % BigInt(1000000007);
    assert.equal(BigInt(m.mulmod(a, b)), expected);
  });
});

describe("montgomeryPowMod", () => {
  it("computes a^e mod n", () => {
    assert.equal(montgomeryPowMod(2, 10, 1000000007), 1024);
    assert.equal(montgomeryPowMod(3, 4, 13), (3 ** 4) % 13);
  });

  it("handles exponent 0", () => {
    assert.equal(montgomeryPowMod(5, 0, 7), 1);
  });

  it("handles exponent 1", () => {
    assert.equal(montgomeryPowMod(5, 1, 7), 5);
  });

  it("Fermat little theorem: a^(p-1) ≡ 1 (mod p)", () => {
    const p = 1000000007;
    assert.equal(montgomeryPowMod(123456789, p - 1, p), 1);
  });
});
