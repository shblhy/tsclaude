import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { DualSegmentTree } from "./dual_segment_tree.js";

describe("DualSegmentTree", () => {
  it("should range update and point query", () => {
    const dst = new DualSegmentTree(5, 0);
    dst.rangeUpdate(0, 4, 3);
    assert.equal(dst.pointQuery(2), 3);
    assert.equal(dst.pointQuery(0), 3);
  });

  it("should support multiple range updates", () => {
    const dst = new DualSegmentTree(6, 0);
    dst.rangeUpdate(0, 5, 1);
    dst.rangeUpdate(2, 4, 2);
    assert.equal(dst.pointQuery(0), 1);
    assert.equal(dst.pointQuery(3), 3); // 1+2
    assert.equal(dst.pointQuery(5), 1);
  });

  it("should handle initial values", () => {
    const dst = new DualSegmentTree(3, 10);
    assert.equal(dst.pointQuery(0), 10);
    dst.rangeUpdate(0, 2, 5);
    assert.equal(dst.pointQuery(1), 15);
  });

  it("should work with assign operation", () => {
    const dst = new DualSegmentTree(4, 0, 'assign');
    dst.rangeUpdate(0, 3, 7);
    dst.rangeUpdate(1, 2, 5);
    assert.equal(dst.pointQuery(0), 7);
    assert.equal(dst.pointQuery(1), 5);
  });
});
