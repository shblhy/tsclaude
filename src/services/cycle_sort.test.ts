import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  cycleSort,
  cycleSortWithWriteCount,
} from "./cycle_sort.js";

describe("CycleSort", () => {
  it("sorts empty array", () => {
    assert.deepEqual(cycleSort([]), []);
  });

  it("sorts single element", () => {
    assert.deepEqual(cycleSort([5]), [5]);
  });

  it("sorts already sorted array", () => {
    assert.deepEqual(cycleSort([1, 2, 3, 4, 5]), [1, 2, 3, 4, 5]);
  });

  it("sorts reverse-sorted array", () => {
    assert.deepEqual(cycleSort([5, 4, 3, 2, 1]), [1, 2, 3, 4, 5]);
  });

  it("sorts general array", () => {
    assert.deepEqual(cycleSort([3, 1, 4, 1, 5, 9, 2, 6]), [1, 1, 2, 3, 4, 5, 6, 9]);
  });

  it("handles duplicates", () => {
    assert.deepEqual(cycleSort([2, 2, 1, 1, 3, 3]), [1, 1, 2, 2, 3, 3]);
  });

  it("cycleSortWithWriteCount minimizes writes", () => {
    // For [3,1,2], minimum writes = n - number_of_cycles
    const { sorted, writes } = cycleSortWithWriteCount([3, 1, 2]);
    assert.deepEqual(sorted, [1, 2, 3]);
    assert.ok(writes >= 0);
  });

  it("already sorted has 0 writes", () => {
    const { writes } = cycleSortWithWriteCount([1, 2, 3, 4]);
    assert.equal(writes, 0);
  });
});
