import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { binarySearch, lowerBound, upperBound } from "./binary_search.ts";

describe("binarySearch", () => {
  it("should find element", () => {
    assert.strictEqual(binarySearch([1,2,3,4,5], 3), 2);
    assert.strictEqual(binarySearch([1,2,3,4,5], 6), -1);
  });

  it("lowerBound should find first position >= target", () => {
    assert.strictEqual(lowerBound([1,2,2,3,4], 2), 1);
  });

  it("upperBound should find first position > target", () => {
    assert.strictEqual(upperBound([1,2,2,3,4], 2), 3);
  });
});
