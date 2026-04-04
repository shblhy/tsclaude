import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { golombEncode, golombDecode } from "./golomb_coding.js";

describe("GolombCoding", () => {
  it("should round-trip encode/decode with m=2", () => {
    for (let n = 0; n <= 10; n++) {
      const encoded = golombEncode(n, 2);
      const decoded = golombDecode(encoded, 2);
      assert.equal(decoded, n, `Round-trip failed for n=${n} with m=2`);
    }
  });

  it("should encode and decode small values with m=4", () => {
    for (let n = 0; n <= 10; n++) {
      const encoded = golombEncode(n, 4);
      const decoded = golombDecode(encoded, 4);
      assert.equal(decoded, n, `Round-trip failed for n=${n}`);
    }
  });

  it("should encode and decode with m=3 (non-power-of-2)", () => {
    for (let n = 0; n <= 15; n++) {
      const encoded = golombEncode(n, 3);
      const decoded = golombDecode(encoded, 3);
      assert.equal(decoded, n, `Round-trip failed for n=${n} with m=3`);
    }
  });

  it("should encode with m=1 (unary coding): n=0 -> '1', n=3 -> '00001'", () => {
    assert.equal(golombEncode(0, 1), "1");
    assert.equal(golombEncode(3, 1), "0001");
    assert.equal(golombDecode("0001", 1), 3);
  });

  it("should handle large m values", () => {
    for (let n = 0; n <= 20; n++) {
      const encoded = golombEncode(n, 8);
      const decoded = golombDecode(encoded, 8);
      assert.equal(decoded, n);
    }
  });
});
