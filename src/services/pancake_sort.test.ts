import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  pancakeSort,
  pancakeFlip,
  pancakeSortSteps,
} from "./pancake_sort.js";

describe("PancakeSort", () => {
  it("sorts empty array", () => {
    assert.deepEqual(pancakeSort([]), []);
  });

  it("sorts single element", () => {
    assert.deepEqual(pancakeSort([1]), [1]);
  });

  it("sorts already sorted", () => {
    assert.deepEqual(pancakeSort([1, 2, 3, 4]), [1, 2, 3, 4]);
  });

  it("sorts reverse-sorted array", () => {
    assert.deepEqual(pancakeSort([4, 3, 2, 1]), [1, 2, 3, 4]);
  });

  it("sorts general array", () => {
    const result = pancakeSort([3, 6, 1, 4, 2, 5]);
    assert.deepEqual(result, [1, 2, 3, 4, 5, 6]);
  });

  it("pancakeFlip reverses prefix of length k", () => {
    assert.deepEqual(pancakeFlip([1, 2, 3, 4, 5], 3), [3, 2, 1, 4, 5]);
  });

  it("pancakeSortSteps returns flip sequence producing sorted output", () => {
    const arr = [3, 1, 4, 2];
    const { sorted, flips } = pancakeSortSteps(arr);
    assert.deepEqual(sorted, [1, 2, 3, 4]);
    // Verify flips produce sorted result
    let cur = [...arr];
    for (const k of flips) {
      cur = pancakeFlip(cur, k);
    }
    assert.deepEqual(cur, [1, 2, 3, 4]);
  });

  it("number of flips is at most 2*(n-1)", () => {
    const arr = [5, 4, 3, 2, 1];
    const { flips } = pancakeSortSteps(arr);
    assert.ok(flips.length <= 2 * (arr.length - 1));
  });
});
