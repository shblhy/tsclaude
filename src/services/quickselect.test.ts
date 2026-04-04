import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  quickselect,
  kthSmallest,
  kthLargest,
  median,
  nthOrder,
} from "./quickselect.js";

describe("Quickselect", () => {
  it("finds 1st smallest (minimum)", () => {
    assert.equal(quickselect([3, 1, 4, 1, 5, 9, 2, 6], 0), 1);
  });

  it("finds last (maximum)", () => {
    const arr = [3, 1, 4, 1, 5, 9, 2, 6];
    assert.equal(quickselect(arr, arr.length - 1), 9);
  });

  it("kthSmallest (1-indexed)", () => {
    assert.equal(kthSmallest([3, 2, 1, 5, 6, 4], 2), 2);
    assert.equal(kthSmallest([3, 2, 1, 5, 6, 4], 4), 4);
  });

  it("kthLargest (1-indexed)", () => {
    assert.equal(kthLargest([3, 2, 1, 5, 6, 4], 1), 6);
    assert.equal(kthLargest([3, 2, 1, 5, 6, 4], 2), 5);
  });

  it("median of odd-length array", () => {
    assert.equal(median([3, 1, 4, 1, 5]), 3);
  });

  it("median of even-length array (lower median)", () => {
    assert.equal(median([3, 1, 4, 1, 5, 9, 2, 6]), 3);
  });

  it("nthOrder: does not mutate original array", () => {
    const arr = [5, 3, 1, 4, 2];
    const copy = [...arr];
    nthOrder(arr, 2);
    assert.deepEqual(arr, copy);
  });

  it("single-element array", () => {
    assert.equal(quickselect([42], 0), 42);
  });
});
