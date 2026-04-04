import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { randomizedSelect, quickSelect } from "./randomized_select.js";

describe("randomizedSelect", () => {
  it("should find kth smallest element", () => {
    const arr = [3, 1, 4, 1, 5, 9, 2, 6];
    assert.equal(randomizedSelect([...arr], 0), 1); // 0th = min
    assert.equal(randomizedSelect([...arr], 7), 9); // 7th = max
  });

  it("should find median", () => {
    const arr = [5, 3, 1, 4, 2];
    assert.equal(randomizedSelect([...arr], 2), 3); // median of sorted [1,2,3,4,5]
  });

  it("should handle duplicates", () => {
    const arr = [2, 2, 2, 2];
    assert.equal(randomizedSelect([...arr], 0), 2);
    assert.equal(randomizedSelect([...arr], 3), 2);
  });

  it("quickSelect should also work", () => {
    const arr = [7, 2, 5, 1, 9, 3];
    assert.equal(quickSelect([...arr], 2), 3); // 2nd smallest in [1,2,3,5,7,9]
  });
});
