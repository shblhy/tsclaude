import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { radixSortMSD, radixSortMSDStrings } from "./radix_sort_msd.js";

describe("radixSortMSD", () => {
  it("sorts positive integers", () => {
    assert.deepEqual(radixSortMSD([170, 45, 75, 90, 802, 24, 2, 66]), [2, 24, 45, 66, 75, 90, 170, 802]);
  });

  it("handles empty array", () => {
    assert.deepEqual(radixSortMSD([]), []);
  });

  it("handles single element", () => {
    assert.deepEqual(radixSortMSD([5]), [5]);
  });

  it("handles all same elements", () => {
    assert.deepEqual(radixSortMSD([3, 3, 3]), [3, 3, 3]);
  });

  it("sorts strings lexicographically", () => {
    const words = ["banana", "apple", "cherry", "date", "apricot"];
    assert.deepEqual(radixSortMSDStrings(words), ["apple", "apricot", "banana", "cherry", "date"]);
  });

  it("handles strings of different lengths", () => {
    assert.deepEqual(radixSortMSDStrings(["z", "aa", "b"]), ["aa", "b", "z"]);
  });
});
