import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { quickselect, median, kthSmallest } from "./quickselect_median.js";

describe("quickselect", () => {
  it("finds kth smallest element (0-indexed)", () => {
    const arr = [3, 1, 4, 1, 5, 9, 2, 6];
    assert.equal(quickselect([...arr], 0), 1);
    assert.equal(quickselect([...arr], 3), 3);
    assert.equal(quickselect([...arr], 7), 9);
  });

  it("median of odd-length array", () => {
    assert.equal(median([3, 1, 4, 1, 5]), 3);
  });

  it("median of even-length array returns lower median", () => {
    assert.equal(median([3, 1, 4, 1, 5, 9]), 3);
  });

  it("kthSmallest returns correct value", () => {
    assert.equal(kthSmallest([7, 2, 5, 1, 8, 3], 3), 3);
  });

  it("single element array", () => {
    assert.equal(quickselect([42], 0), 42);
    assert.equal(median([42]), 42);
  });

  it("already sorted array", () => {
    assert.equal(quickselect([1, 2, 3, 4, 5], 2), 3);
  });

  it("reverse sorted array", () => {
    assert.equal(quickselect([5, 4, 3, 2, 1], 2), 3);
  });
});
