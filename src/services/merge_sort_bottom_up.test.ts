import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { mergeSortBottomUp, mergeSortBottomUpBy } from "./merge_sort_bottom_up.js";

describe("mergeSortBottomUp", () => {
  it("sorts integer array", () => {
    assert.deepEqual(mergeSortBottomUp([5, 3, 8, 1, 9, 2, 7, 4, 6]), [1, 2, 3, 4, 5, 6, 7, 8, 9]);
  });

  it("handles empty array", () => {
    assert.deepEqual(mergeSortBottomUp([]), []);
  });

  it("handles single element", () => {
    assert.deepEqual(mergeSortBottomUp([42]), [42]);
  });

  it("handles already sorted", () => {
    assert.deepEqual(mergeSortBottomUp([1, 2, 3, 4, 5]), [1, 2, 3, 4, 5]);
  });

  it("handles reverse sorted", () => {
    assert.deepEqual(mergeSortBottomUp([5, 4, 3, 2, 1]), [1, 2, 3, 4, 5]);
  });

  it("sorts with custom comparator", () => {
    const arr = ["banana", "apple", "cherry", "date"];
    const sorted = mergeSortBottomUpBy(arr, (a, b) => a.localeCompare(b));
    assert.deepEqual(sorted, ["apple", "banana", "cherry", "date"]);
  });

  it("stable sort preserves original order for equal elements", () => {
    const arr = [{ v: 2, i: 0 }, { v: 1, i: 1 }, { v: 2, i: 2 }];
    const sorted = mergeSortBottomUpBy(arr, (a, b) => a.v - b.v);
    assert.deepEqual(sorted.map(x => x.i), [1, 0, 2]);
  });
});
