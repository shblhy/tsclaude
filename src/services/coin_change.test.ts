import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { coinChange } from "./coin_change.ts";

describe("coinChange", () => {
  it("should find minimum coins", () => {
    assert.strictEqual(coinChange([1,5,10,25], 36), 3);
  });

  it("should return -1 when impossible", () => {
    assert.strictEqual(coinChange([2], 3), -1);
  });

  it("should handle amount 0", () => {
    assert.strictEqual(coinChange([1,2,5], 0), 0);
  });
});
