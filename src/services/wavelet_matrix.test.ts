import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { WaveletMatrix } from "./wavelet_matrix.js";

describe("WaveletMatrix", () => {
  it("should find kth smallest in range", () => {
    const wm = new WaveletMatrix([1, 5, 3, 2, 4]);
    // kth smallest in [0..4] (1-indexed)
    assert.equal(wm.kthSmallest(0, 4, 1), 1); // 1st smallest = 1
    assert.equal(wm.kthSmallest(0, 4, 3), 3); // 3rd smallest = 3
    assert.equal(wm.kthSmallest(0, 4, 5), 5); // 5th smallest = 5
  });

  it("should count values less than v in range", () => {
    const wm = new WaveletMatrix([1, 3, 5, 2, 4]);
    // Count values < 3 in range [0..4]: 1, 2 -> count = 2
    assert.equal(wm.countLess(0, 4, 3), 2);
    // Count values < 5 in range [0..4]: 1,3,2,4 -> count = 4
    assert.equal(wm.countLess(0, 4, 5), 4);
  });

  it("should handle range queries", () => {
    const wm = new WaveletMatrix([4, 1, 3, 2, 5, 6]);
    assert.equal(wm.kthSmallest(1, 4, 2), 2); // range [1..4], 2nd smallest
  });

  it("should handle duplicate values", () => {
    const wm = new WaveletMatrix([3, 1, 3, 1, 3]);
    assert.equal(wm.kthSmallest(0, 4, 1), 1);
    assert.equal(wm.kthSmallest(0, 4, 2), 1);
    assert.equal(wm.kthSmallest(0, 4, 3), 3);
  });

  it("should count elements in value range", () => {
    const wm = new WaveletMatrix([1, 2, 3, 4, 5]);
    // Count values in [2, 4] in full range: 2, 3, 4 -> 3
    assert.equal(wm.countRange(0, 4, 2, 4), 3);
  });
});
