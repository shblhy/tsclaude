import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { polyphaseMergeSort } from "./polyphase_merge_sort.js";

describe("polyphaseMergeSort", () => {
  it("sorts empty array", () => {
    assert.deepEqual(polyphaseMergeSort([]), []);
  });

  it("sorts single element", () => {
    assert.deepEqual(polyphaseMergeSort([5]), [5]);
  });

  it("sorts two elements", () => {
    assert.deepEqual(polyphaseMergeSort([2, 1]), [1, 2]);
  });

  it("sorts already sorted", () => {
    assert.deepEqual(polyphaseMergeSort([1, 2, 3, 4, 5]), [1, 2, 3, 4, 5]);
  });

  it("sorts reverse sorted", () => {
    assert.deepEqual(polyphaseMergeSort([5, 4, 3, 2, 1]), [1, 2, 3, 4, 5]);
  });

  it("sorts random array", () => {
    assert.deepEqual(polyphaseMergeSort([3, 1, 4, 1, 5, 9, 2, 6, 5]), [1, 1, 2, 3, 4, 5, 5, 6, 9]);
  });

  it("sorts with negatives", () => {
    assert.deepEqual(polyphaseMergeSort([-2, 4, -1, 3, 0]), [-2, -1, 0, 3, 4]);
  });

  it("does not mutate original", () => {
    const arr = [3, 1, 2];
    polyphaseMergeSort(arr);
    assert.deepEqual(arr, [3, 1, 2]);
  });
});
