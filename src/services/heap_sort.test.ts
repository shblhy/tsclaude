import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { heapSort } from "./heap_sort.js";

describe("heapSort", () => {
  it("sorts numbers in ascending order", () => {
    assert.deepEqual(heapSort([3, 1, 4, 1, 5, 9, 2, 6]), [1, 1, 2, 3, 4, 5, 6, 9]);
  });

  it("handles empty array", () => {
    assert.deepEqual(heapSort([]), []);
  });

  it("handles single element", () => {
    assert.deepEqual(heapSort([42]), [42]);
  });

  it("handles already sorted array", () => {
    assert.deepEqual(heapSort([1, 2, 3, 4, 5]), [1, 2, 3, 4, 5]);
  });

  it("handles reverse sorted array", () => {
    assert.deepEqual(heapSort([5, 4, 3, 2, 1]), [1, 2, 3, 4, 5]);
  });

  it("sorts with custom comparator in descending order", () => {
    assert.deepEqual(heapSort([3, 1, 4, 2], (a, b) => b - a), [4, 3, 2, 1]);
  });

  it("does not mutate original array", () => {
    const arr = [3, 1, 2];
    heapSort(arr);
    assert.deepEqual(arr, [3, 1, 2]);
  });
});
