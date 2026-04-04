import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { countingSortStable, countingSortObjects } from "./counting_sort_stable.js";

describe("countingSortStable", () => {
  it("sorts basic integer array", () => {
    assert.deepEqual(countingSortStable([4, 2, 1, 3, 2]), [1, 2, 2, 3, 4]);
  });

  it("handles empty array", () => {
    assert.deepEqual(countingSortStable([]), []);
  });

  it("handles single element", () => {
    assert.deepEqual(countingSortStable([7]), [7]);
  });

  it("handles all same elements", () => {
    assert.deepEqual(countingSortStable([3, 3, 3, 3]), [3, 3, 3, 3]);
  });

  it("preserves stability for objects", () => {
    const items = [
      { val: 2, id: "a" },
      { val: 1, id: "b" },
      { val: 2, id: "c" },
      { val: 1, id: "d" },
    ];
    const sorted = countingSortObjects(items, x => x.val);
    assert.deepEqual(sorted.map(x => x.id), ["b", "d", "a", "c"]);
  });

  it("handles large values with offset", () => {
    assert.deepEqual(countingSortStable([100, 200, 150, 100]), [100, 100, 150, 200]);
  });
});
