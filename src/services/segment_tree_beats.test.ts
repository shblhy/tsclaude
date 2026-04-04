import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { SegmentTreeBeats } from "./segment_tree_beats.js";

describe("SegmentTreeBeats", () => {
  it("should initialize with array values", () => {
    const tree = new SegmentTreeBeats([1, 2, 3, 4, 5]);
    assert.equal(tree.queryMax(0, 4), 5);
    assert.equal(tree.queryMin(0, 4), 1);
    assert.equal(tree.querySum(0, 4), 15);
  });

  it("should perform chmin operation (break when max > val)", () => {
    const tree = new SegmentTreeBeats([5, 3, 7, 2, 6]);
    tree.chmin(0, 4, 6); // clamp all values to max 6
    assert.equal(tree.queryMax(0, 4), 6);
    assert.equal(tree.queryMin(0, 4), 2);
    assert.equal(tree.querySum(0, 4), 5 + 3 + 6 + 2 + 6);
  });

  it("should perform chmax operation (break when min < val)", () => {
    const tree = new SegmentTreeBeats([5, 3, 7, 2, 6]);
    tree.chmax(0, 4, 4); // clamp all values to min 4
    assert.equal(tree.queryMin(0, 4), 4);
    assert.equal(tree.queryMax(0, 4), 7);
    assert.equal(tree.querySum(0, 4), 5 + 4 + 7 + 4 + 6);
  });

  it("should perform range add operation", () => {
    const tree = new SegmentTreeBeats([1, 2, 3, 4, 5]);
    tree.add(1, 3, 10);
    assert.equal(tree.querySum(0, 4), 1 + 12 + 13 + 14 + 5);
    assert.equal(tree.queryMax(0, 4), 14);
    assert.equal(tree.queryMin(0, 4), 1);
  });

  it("should handle single element queries", () => {
    const tree = new SegmentTreeBeats([3, 1, 4, 1, 5]);
    assert.equal(tree.querySum(2, 2), 4);
    assert.equal(tree.queryMax(0, 0), 3);
    assert.equal(tree.queryMin(4, 4), 5);
  });

  it("should combine chmin and add correctly", () => {
    const tree = new SegmentTreeBeats([1, 2, 3, 4, 5]);
    tree.add(0, 4, 5); // [6, 7, 8, 9, 10]
    tree.chmin(0, 4, 8); // [6, 7, 8, 8, 8]
    assert.equal(tree.queryMax(0, 4), 8);
    assert.equal(tree.querySum(0, 4), 6 + 7 + 8 + 8 + 8);
  });

  it("should handle partial range operations", () => {
    const tree = new SegmentTreeBeats([1, 2, 3, 4, 5]);
    tree.chmin(1, 3, 3);
    assert.equal(tree.queryMax(1, 3), 3);
    assert.equal(tree.queryMax(0, 4), 5); // element 4 unchanged
    assert.equal(tree.querySum(0, 4), 1 + 2 + 3 + 3 + 5);
  });
});
