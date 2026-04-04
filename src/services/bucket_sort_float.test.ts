import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { bucketSortFloat, bucketSort } from "./bucket_sort_float.js";

describe("bucketSortFloat", () => {
  it("sorts floats in [0,1)", () => {
    const arr = [0.78, 0.17, 0.39, 0.26, 0.72, 0.94, 0.21, 0.12, 0.23, 0.68];
    const sorted = bucketSortFloat(arr);
    const expected = [...arr].sort((a, b) => a - b);
    assert.deepEqual(sorted, expected);
  });

  it("handles empty array", () => {
    assert.deepEqual(bucketSortFloat([]), []);
  });

  it("handles single element", () => {
    assert.deepEqual(bucketSortFloat([0.5]), [0.5]);
  });

  it("handles all same floats", () => {
    assert.deepEqual(bucketSortFloat([0.5, 0.5, 0.5]), [0.5, 0.5, 0.5]);
  });

  it("sorts general numbers with bucketSort", () => {
    const arr = [3.2, 1.5, 4.1, 1.1, 5.9, 2.6];
    const sorted = bucketSort(arr);
    const expected = [...arr].sort((a, b) => a - b);
    assert.deepEqual(sorted, expected);
  });

  it("bucketSort handles negative numbers", () => {
    const arr = [-1.5, 3.2, -0.5, 2.1];
    const sorted = bucketSort(arr);
    const expected = [...arr].sort((a, b) => a - b);
    assert.deepEqual(sorted, expected);
  });
});
