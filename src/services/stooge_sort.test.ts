import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { stoogeSort } from "./stooge_sort.js";

describe("stoogeSort", () => {
  it("sorts empty array", () => {
    assert.deepEqual(stoogeSort([]), []);
  });

  it("sorts single element", () => {
    assert.deepEqual(stoogeSort([42]), [42]);
  });

  it("sorts two elements", () => {
    assert.deepEqual(stoogeSort([2, 1]), [1, 2]);
  });

  it("sorts already sorted array", () => {
    assert.deepEqual(stoogeSort([1, 2, 3, 4, 5]), [1, 2, 3, 4, 5]);
  });

  it("sorts reverse sorted array", () => {
    assert.deepEqual(stoogeSort([5, 4, 3, 2, 1]), [1, 2, 3, 4, 5]);
  });

  it("sorts array with duplicates", () => {
    assert.deepEqual(stoogeSort([3, 1, 4, 1, 5, 9, 2, 6, 5]), [1, 1, 2, 3, 4, 5, 5, 6, 9]);
  });

  it("sorts negative numbers", () => {
    assert.deepEqual(stoogeSort([-3, 0, -1, 2, -5]), [-5, -3, -1, 0, 2]);
  });

  it("does not mutate original array", () => {
    const arr = [3, 1, 2];
    stoogeSort(arr);
    assert.deepEqual(arr, [3, 1, 2]);
  });
});
