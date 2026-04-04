import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { chineseRemainderExtended } from "./chinese_remainder_extended.js";

describe("chineseRemainderExtended", () => {
  it("should solve basic CRT", () => {
    // x ≡ 2 (mod 3), x ≡ 3 (mod 5) => x ≡ 8 (mod 15)
    const result = chineseRemainderExtended([2, 3], [3, 5]);
    assert.equal(result.x % 3n, 2n);
    assert.equal(result.x % 5n, 3n);
  });

  it("should handle single congruence", () => {
    const result = chineseRemainderExtended([7], [11]);
    assert.equal(result.x % 11n, 7n);
  });

  it("should handle coprime moduli", () => {
    // x ≡ 1 (mod 2), x ≡ 2 (mod 3), x ≡ 3 (mod 5)
    const result = chineseRemainderExtended([1, 2, 3], [2, 3, 5]);
    assert.equal(result.x % 2n, 1n);
    assert.equal(result.x % 3n, 2n);
    assert.equal(result.x % 5n, 3n);
  });

  it("should detect inconsistent system", () => {
    // x ≡ 0 (mod 2), x ≡ 1 (mod 4) - inconsistent
    const result = chineseRemainderExtended([0, 1], [2, 4]);
    assert.equal(result.consistent, false);
  });
});
