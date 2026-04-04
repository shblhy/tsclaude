import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { librarySort } from "./library_sort.js";

describe("librarySort", () => {
  it("sorts empty array", () => {
    assert.deepEqual(librarySort([]), []);
  });

  it("sorts single element", () => {
    assert.deepEqual(librarySort([5]), [5]);
  });

  it("sorts two elements", () => {
    assert.deepEqual(librarySort([2, 1]), [1, 2]);
  });

  it("sorts already sorted", () => {
    assert.deepEqual(librarySort([1, 2, 3, 4, 5]), [1, 2, 3, 4, 5]);
  });

  it("sorts reverse sorted", () => {
    assert.deepEqual(librarySort([5, 4, 3, 2, 1]), [1, 2, 3, 4, 5]);
  });

  it("sorts random array", () => {
    assert.deepEqual(librarySort([3, 1, 4, 1, 5, 9, 2, 6]), [1, 1, 2, 3, 4, 5, 6, 9]);
  });

  it("sorts negative numbers", () => {
    assert.deepEqual(librarySort([-3, 0, -1, 2]), [-3, -1, 0, 2]);
  });

  it("does not mutate original array", () => {
    const arr = [3, 1, 2];
    librarySort(arr);
    assert.deepEqual(arr, [3, 1, 2]);
  });
});
