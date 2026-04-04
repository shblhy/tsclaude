import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  medianOfMedians,
  deterministicSelect,
} from "./median_of_medians.js";

describe("MedianOfMedians", () => {
  it("finds minimum (k=0)", () => {
    assert.equal(medianOfMedians([3, 1, 4, 1, 5, 9, 2, 6], 0), 1);
  });

  it("finds maximum (k=n-1)", () => {
    const arr = [3, 1, 4, 1, 5, 9, 2, 6];
    assert.equal(medianOfMedians(arr, arr.length - 1), 9);
  });

  it("finds median of [1..9]", () => {
    const arr = [9, 8, 7, 6, 5, 4, 3, 2, 1];
    assert.equal(medianOfMedians(arr, 4), 5);
  });

  it("handles duplicates", () => {
    assert.equal(medianOfMedians([3, 3, 3, 3, 3], 2), 3);
  });

  it("deterministicSelect k=2 of [5,2,4,1,3]", () => {
    assert.equal(deterministicSelect([5, 2, 4, 1, 3], 2), 3);
  });

  it("single element", () => {
    assert.equal(medianOfMedians([42], 0), 42);
  });

  it("two elements", () => {
    assert.equal(medianOfMedians([2, 1], 0), 1);
    assert.equal(medianOfMedians([2, 1], 1), 2);
  });

  it("does not modify original array", () => {
    const arr = [5, 3, 1, 4, 2];
    const copy = [...arr];
    medianOfMedians(arr, 2);
    assert.deepEqual(arr, copy);
  });
});
