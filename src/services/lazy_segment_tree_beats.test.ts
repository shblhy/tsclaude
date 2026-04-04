import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { SegmentTreeBeats } from "./lazy_segment_tree_beats.js";

describe("SegmentTreeBeats", () => {
  it("should chmin operation", () => {
    const tree = new SegmentTreeBeats([5, 3, 7, 2, 8]);
    tree.chmin(0, 4, 6); // clamp all to max 6
    assert.equal(tree.queryMax(0, 4), 6);
  });

  it("should query sum", () => {
    const tree = new SegmentTreeBeats([1, 2, 3, 4, 5]);
    assert.equal(tree.querySum(0, 4), 15);
  });

  it("should add to range", () => {
    const tree = new SegmentTreeBeats([1, 2, 3]);
    tree.add(0, 2, 5);
    assert.equal(tree.querySum(0, 2), 21);
  });

  it("should query max in range", () => {
    const tree = new SegmentTreeBeats([3, 1, 4, 1, 5, 9, 2, 6]);
    assert.equal(tree.queryMax(0, 7), 9);
    assert.equal(tree.queryMax(0, 3), 4);
  });
});
