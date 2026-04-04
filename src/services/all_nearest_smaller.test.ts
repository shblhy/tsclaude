import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { allNearestSmaller } from "./all_nearest_smaller.js";

describe("allNearestSmaller", () => {
  it("should find nearest smaller to left", () => {
    const arr = [4, 3, 5, 2, 1];
    const result = allNearestSmaller(arr);
    assert.deepEqual(result.left, [-1, -1, 1, -1, -1]);
  });

  it("should find nearest smaller to right", () => {
    const arr = [4, 3, 5, 2, 1];
    const result = allNearestSmaller(arr);
    assert.deepEqual(result.right, [1, 3, 3, 4, -1]);
  });

  it("should handle all same", () => {
    const result = allNearestSmaller([3, 3, 3]);
    assert.deepEqual(result.left, [-1, -1, -1]);
    assert.deepEqual(result.right, [-1, -1, -1]);
  });

  it("should handle sorted ascending", () => {
    const result = allNearestSmaller([1, 2, 3]);
    assert.deepEqual(result.left, [-1, 0, 1]);
    assert.deepEqual(result.right, [-1, -1, -1]);
  });
});
