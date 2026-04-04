import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { inducedSort } from "./induced_sort.js";

describe("inducedSort", () => {
  it("should sort array using induced sorting", () => {
    const result = inducedSort([3, 1, 4, 1, 5, 9, 2, 6]);
    assert.deepEqual(result, [1, 1, 2, 3, 4, 5, 6, 9]);
  });

  it("should handle already sorted array", () => {
    const result = inducedSort([1, 2, 3, 4, 5]);
    assert.deepEqual(result, [1, 2, 3, 4, 5]);
  });

  it("should handle reverse sorted array", () => {
    const result = inducedSort([5, 4, 3, 2, 1]);
    assert.deepEqual(result, [1, 2, 3, 4, 5]);
  });

  it("should handle duplicates", () => {
    const result = inducedSort([2, 2, 1, 1, 3, 3]);
    assert.deepEqual(result, [1, 1, 2, 2, 3, 3]);
  });
});
