import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { PersistentSegmentTree } from "./persistent_segment_tree.js";

describe("PersistentSegmentTree", () => {
  it("supports point update and range sum query on versions", () => {
    const pst = new PersistentSegmentTree(8);
    const v0 = pst.build([1, 2, 3, 4, 5, 6, 7, 8]);

    // Update index 3 to 10 => creates v1
    const v1 = pst.update(v0, 0, 7, 3, 10);
    // Original v0 unchanged
    assert.equal(pst.query(v0, 0, 7, 0, 7), 36);
    // v1 has index 3 = 10, so sum = 36 - 4 + 10 = 42
    assert.equal(pst.query(v1, 0, 7, 0, 7), 42);
  });

  it("supports range queries on different versions", () => {
    const pst = new PersistentSegmentTree(4);
    const v0 = pst.build([1, 2, 3, 4]);
    const v1 = pst.update(v0, 0, 3, 1, 10); // index 1: 2->10

    assert.equal(pst.query(v0, 0, 3, 0, 3), 10);
    assert.equal(pst.query(v1, 0, 3, 0, 3), 18);
    assert.equal(pst.query(v0, 0, 3, 1, 2), 5);  // 2+3
    assert.equal(pst.query(v1, 0, 3, 1, 2), 13); // 10+3
  });

  it("chains multiple updates", () => {
    const pst = new PersistentSegmentTree(4);
    const v0 = pst.build([0, 0, 0, 0]);
    const v1 = pst.update(v0, 0, 3, 0, 5);
    const v2 = pst.update(v1, 0, 3, 2, 3);
    const v3 = pst.update(v2, 0, 3, 1, 7);

    assert.equal(pst.query(v3, 0, 3, 0, 3), 15);
    // v1 only has index 0 = 5
    assert.equal(pst.query(v1, 0, 3, 0, 3), 5);
  });
});
