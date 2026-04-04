import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { slowsort } from "./slowsort.js";

describe("slowsort", () => {
  it("sorts empty array", () => {
    assert.deepEqual(slowsort([]), []);
  });

  it("sorts single element", () => {
    assert.deepEqual(slowsort([7]), [7]);
  });

  it("sorts two elements ascending", () => {
    assert.deepEqual(slowsort([2, 1]), [1, 2]);
  });

  it("sorts already sorted", () => {
    assert.deepEqual(slowsort([1, 2, 3]), [1, 2, 3]);
  });

  it("sorts reverse sorted", () => {
    assert.deepEqual(slowsort([5, 4, 3, 2, 1]), [1, 2, 3, 4, 5]);
  });

  it("sorts with duplicates", () => {
    assert.deepEqual(slowsort([3, 3, 1, 2, 1]), [1, 1, 2, 3, 3]);
  });

  it("does not mutate original array", () => {
    const arr = [3, 1, 2];
    slowsort(arr);
    assert.deepEqual(arr, [3, 1, 2]);
  });
});
