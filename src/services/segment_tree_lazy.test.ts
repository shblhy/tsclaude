import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { SegmentTreeLazy } from "./segment_tree_lazy.js";

describe("SegmentTreeLazy", () => {
  it("range update and range query", () => {
    const tree = new SegmentTreeLazy(5, 0);
    tree.rangeUpdate(0, 4, 1);
    assert.equal(tree.rangeQuery(0, 4), 5);
    tree.rangeUpdate(1, 3, 2);
    assert.equal(tree.rangeQuery(1, 3), 9);
    assert.equal(tree.rangeQuery(0, 0), 1);
    assert.equal(tree.rangeQuery(4, 4), 1);
  });

  it("point query after range updates", () => {
    const tree = new SegmentTreeLazy(6, 0);
    tree.rangeUpdate(0, 5, 3);
    tree.rangeUpdate(2, 4, 2);
    assert.equal(tree.pointQuery(0), 3);
    assert.equal(tree.pointQuery(2), 5);
    assert.equal(tree.pointQuery(4), 5);
    assert.equal(tree.pointQuery(5), 3);
  });

  it("initializes from array", () => {
    const tree = SegmentTreeLazy.fromArray([1, 2, 3, 4, 5]);
    assert.equal(tree.rangeQuery(0, 4), 15);
    assert.equal(tree.rangeQuery(1, 3), 9);
  });

  it("single element range", () => {
    const tree = SegmentTreeLazy.fromArray([10, 20, 30]);
    assert.equal(tree.rangeQuery(1, 1), 20);
    tree.rangeUpdate(1, 1, 5);
    assert.equal(tree.rangeQuery(1, 1), 25);
  });
});
