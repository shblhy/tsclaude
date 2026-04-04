import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { mergeSort } from "./merge_sort.ts";

describe("mergeSort", () => {
  it("should sort numbers", () => {
    assert.deepStrictEqual(mergeSort([3,1,4,1,5,9,2,6]), [1,1,2,3,4,5,6,9]);
  });

  it("should handle empty array", () => {
    assert.deepStrictEqual(mergeSort([]), []);
  });

  it("should handle single element", () => {
    assert.deepStrictEqual(mergeSort([42]), [42]);
  });

  it("should sort with custom comparator", () => {
    assert.deepStrictEqual(mergeSort([3,1,2], (a,b) => b-a), [3,2,1]);
  });
});
