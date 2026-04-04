import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { countingSort } from "./counting_sort.ts";

describe("countingSort", () => {
  it("should sort non-negative integers", () => {
    assert.deepStrictEqual(countingSort([4,2,2,8,3,3,1]), [1,2,2,3,3,4,8]);
  });

  it("should handle empty array", () => {
    assert.deepStrictEqual(countingSort([]), []);
  });

  it("should handle single element", () => {
    assert.deepStrictEqual(countingSort([5]), [5]);
  });

  it("should handle all same elements", () => {
    assert.deepStrictEqual(countingSort([3,3,3]), [3,3,3]);
  });
});
