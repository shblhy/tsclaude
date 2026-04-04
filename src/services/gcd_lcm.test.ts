import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { gcd, lcm } from "./gcd_lcm.ts";

describe("gcd and lcm", () => {
  it("should compute GCD", () => {
    assert.strictEqual(gcd(48, 18), 6);
    assert.strictEqual(gcd(0, 5), 5);
    assert.strictEqual(gcd(7, 7), 7);
  });

  it("should compute LCM", () => {
    assert.strictEqual(lcm(4, 6), 12);
    assert.strictEqual(lcm(3, 5), 15);
  });

  it("should handle gcd of 1", () => {
    assert.strictEqual(gcd(13, 7), 1);
  });
});
