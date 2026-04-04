import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { radixSort } from "./radix_sort.ts";

describe("radixSort", () => {
  it("should sort non-negative integers", () => {
    assert.deepStrictEqual(radixSort([170,45,75,90,802,24,2,66]), [2,24,45,66,75,90,170,802]);
  });

  it("should handle empty array", () => {
    assert.deepStrictEqual(radixSort([]), []);
  });

  it("should handle single element", () => {
    assert.deepStrictEqual(radixSort([42]), [42]);
  });

  it("should handle already sorted", () => {
    assert.deepStrictEqual(radixSort([1,2,3,4,5]), [1,2,3,4,5]);
  });
});
