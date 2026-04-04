import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { SegmentTree } from "./segment_tree.ts";

describe("SegmentTree", () => {
  it("should compute range sum", () => {
    const tree = new SegmentTree([1, 2, 3, 4, 5]);
    assert.strictEqual(tree.query(0, 4), 15);
    assert.strictEqual(tree.query(1, 3), 9);
  });

  it("should update and recompute", () => {
    const tree = new SegmentTree([1, 2, 3, 4, 5]);
    tree.update(2, 10);
    assert.strictEqual(tree.query(0, 4), 22);
  });

  it("should handle single element", () => {
    const tree = new SegmentTree([7]);
    assert.strictEqual(tree.query(0, 0), 7);
  });
});
