import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { twoSum, containerWithMostWater } from "./two_pointers.ts";

describe("twoPointers", () => {
  it("should find pair with target sum in sorted array", () => {
    const result = twoSum([1,2,3,4,6], 6);
    assert.deepStrictEqual(result, [1, 3]);
  });

  it("should return null if no pair found", () => {
    assert.strictEqual(twoSum([1,2,3], 10), null);
  });

  it("should compute container with most water", () => {
    assert.strictEqual(containerWithMostWater([1,8,6,2,5,4,8,3,7]), 49);
  });
});
