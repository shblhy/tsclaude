import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { SegmentBeats } from "./segment_beats.js";

describe("SegmentBeats", () => {
  it("should query max in range", () => {
    const sb = new SegmentBeats([1, 5, 3, 7, 2]);
    assert.equal(sb.queryMax(0, 4), 7);
    assert.equal(sb.queryMax(0, 2), 5);
    assert.equal(sb.queryMax(2, 4), 7);
  });

  it("should query sum in range", () => {
    const sb = new SegmentBeats([1, 2, 3, 4, 5]);
    assert.equal(sb.querySum(0, 4), 15);
    assert.equal(sb.querySum(1, 3), 9);
  });

  it("should chmin update (set values greater than v to v)", () => {
    const sb = new SegmentBeats([3, 5, 2, 8, 4]);
    sb.chmin(0, 4, 4);
    assert.equal(sb.queryMax(0, 4), 4);
    assert.equal(sb.querySum(0, 4), 17);
  });

  it("should handle single element", () => {
    const sb = new SegmentBeats([42]);
    assert.equal(sb.queryMax(0, 0), 42);
    assert.equal(sb.querySum(0, 0), 42);
    sb.chmin(0, 0, 10);
    assert.equal(sb.queryMax(0, 0), 10);
  });

  it("should handle chmin with no effect", () => {
    const sb = new SegmentBeats([1, 2, 3]);
    sb.chmin(0, 2, 10);
    assert.equal(sb.querySum(0, 2), 6);
    assert.equal(sb.queryMax(0, 2), 3);
  });
});
