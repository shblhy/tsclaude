import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { chineseRemainder, extendedGcd } from "./chinese_remainder.js";

describe("ChineseRemainder", () => {
  it("classic example: x≡2(mod3), x≡3(mod5), x≡2(mod7) -> 23", () => {
    const result = chineseRemainder([2, 3, 2], [3, 5, 7]);
    assert.ok(result !== null);
    assert.equal(result! % 3, 2);
    assert.equal(result! % 5, 3);
    assert.equal(result! % 7, 2);
  });

  it("two congruences", () => {
    const result = chineseRemainder([1, 2], [3, 5]);
    assert.ok(result !== null);
    assert.equal(result! % 3, 1);
    assert.equal(result! % 5, 2);
  });

  it("returns null when no solution exists", () => {
    // x≡1(mod6), x≡2(mod4): gcd(6,4)=2 but 1≠2 mod 2 -> no solution
    const result = chineseRemainder([1, 2], [6, 4]);
    assert.equal(result, null);
  });

  it("extendedGcd computes Bezout coefficients", () => {
    const [g, x, y] = extendedGcd(35, 15);
    assert.equal(g, 5);
    assert.equal(35 * x + 15 * y, 5);
  });
});
