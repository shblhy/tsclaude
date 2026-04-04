import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { SegmentTreeBeats } from "./segment_tree_beats.js";

describe("SegmentTreeBeats", () => {
  it("initializes with array values", () => {
    const t = new SegmentTreeBeats([1, 2, 3, 4, 5]);
    assert.equal(t.queryMax(0, 4), 5);
    assert.equal(t.queryMin(0, 4), 1);
    assert.equal(t.querySum(0, 4), 15);
  });

  it("supports range chmin (break when max <= v)", () => {
    const t = new SegmentTreeBeats([5, 3, 8, 2, 7]);
    t.rangeChmin(0, 4, 6); // clamp max to 6
    assert.equal(t.queryMax(0, 4), 6);
    assert.equal(t.querySum(0, 4), 5 + 3 + 6 + 2 + 6);
  });

  it("supports range chmax", () => {
    const t = new SegmentTreeBeats([5, 3, 8, 2, 7]);
    t.rangeChmax(0, 4, 4); // clamp min to 4
    assert.equal(t.queryMin(0, 4), 4);
    assert.equal(t.querySum(0, 4), 5 + 4 + 8 + 4 + 7);
  });

  it("supports range add", () => {
    const t = new SegmentTreeBeats([1, 2, 3, 4, 5]);
    t.rangeAdd(1, 3, 10);
    assert.equal(t.querySum(0, 4), 1 + 12 + 13 + 14 + 5);
    assert.equal(t.queryMax(1, 3), 14);
  });

  it("handles single element", () => {
    const t = new SegmentTreeBeats([42]);
    assert.equal(t.queryMax(0, 0), 42);
    t.rangeChmin(0, 0, 10);
    assert.equal(t.queryMax(0, 0), 10);
  });

  it("combined operations", () => {
    const t = new SegmentTreeBeats([1, 5, 3, 7, 2]);
    t.rangeAdd(0, 4, 2);  // [3,7,5,9,4]
    t.rangeChmin(0, 4, 6); // [3,6,5,6,4]
    assert.equal(t.queryMax(0, 4), 6);
    assert.equal(t.querySum(0, 4), 3 + 6 + 5 + 6 + 4);
  });
});
