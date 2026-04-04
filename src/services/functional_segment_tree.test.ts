import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { FunctionalSegmentTree } from "./functional_segment_tree.js";

describe("FunctionalSegmentTree", () => {
  it("builds from array and queries sum", () => {
    const arr = [1, 3, 5, 7, 9, 11];
    const fst = FunctionalSegmentTree.build(arr);
    assert.equal(fst.query(0, 5), 36);
    assert.equal(fst.query(1, 3), 15);
    assert.equal(fst.query(2, 2), 5);
  });

  it("update creates new version without mutating old", () => {
    const arr = [1, 2, 3, 4, 5];
    const v0 = FunctionalSegmentTree.build(arr);
    const v1 = v0.update(2, 10);
    // New version has updated value
    assert.equal(v1.query(0, 4), 22);
    // Old version unchanged
    assert.equal(v0.query(0, 4), 15);
  });

  it("multiple versions are independent", () => {
    const arr = [1, 1, 1, 1, 1];
    const v0 = FunctionalSegmentTree.build(arr);
    const v1 = v0.update(0, 5);
    const v2 = v1.update(4, 5);
    assert.equal(v0.query(0, 4), 5);
    assert.equal(v1.query(0, 4), 9);
    assert.equal(v2.query(0, 4), 13);
  });

  it("single element array", () => {
    const fst = FunctionalSegmentTree.build([42]);
    assert.equal(fst.query(0, 0), 42);
    const v1 = fst.update(0, 100);
    assert.equal(v1.query(0, 0), 100);
    assert.equal(fst.query(0, 0), 42);
  });
});
