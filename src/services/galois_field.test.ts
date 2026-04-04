import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { GaloisField } from "./galois_field.js";

describe("GaloisField", () => {
  it("GF(2^8) addition is XOR", () => {
    const gf = new GaloisField(8, 0x11b); // AES polynomial
    assert.equal(gf.add(0x53, 0xCA), 0x99);
  });

  it("GF(2^8) multiplication", () => {
    const gf = new GaloisField(8, 0x11b);
    assert.equal(gf.multiply(0x53, 0xCA), 0x01);
  });

  it("inverse of x is 1/x", () => {
    const gf = new GaloisField(8, 0x11b);
    const x = 0x53;
    const inv = gf.inverse(x);
    assert.equal(gf.multiply(x, inv), 1);
  });

  it("power computation", () => {
    const gf = new GaloisField(8, 0x11b);
    assert.equal(gf.power(2, 0), 1);
    assert.equal(gf.power(2, 1), 2);
    assert.equal(gf.power(2, 8), gf.multiply(gf.power(2, 4), gf.power(2, 4)));
  });

  it("multiply by 1 is identity", () => {
    const gf = new GaloisField(8, 0x11b);
    for (const x of [1, 5, 17, 255]) {
      assert.equal(gf.multiply(x, 1), x);
    }
  });
});
