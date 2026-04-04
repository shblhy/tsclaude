import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { PersistentSegTree } from "./persistent_segment_tree.js";

describe("PersistentSegmentTree", () => {
  it("builds initial version and queries full range", () => {
    const pst = new PersistentSegTree([1, 2, 3, 4, 5]);
    assert.equal(pst.query(0, 0, 4), 15);
  });

  it("creates new version after update without changing old", () => {
    const pst = new PersistentSegTree([1, 2, 3, 4, 5]);
    pst.update(0, 2, 10); // version 1: index 2 -> 10
    assert.equal(pst.query(1, 2, 2), 10);
    assert.equal(pst.query(0, 2, 2), 3); // version 0 unchanged
  });

  it("multiple versions are independent", () => {
    const pst = new PersistentSegTree([0, 0, 0]);
    pst.update(0, 0, 5);   // v1: [5,0,0]
    pst.update(1, 1, 7);   // v2: [5,7,0]
    pst.update(2, 2, 3);   // v3: [5,7,3]

    assert.equal(pst.query(0, 0, 2), 0);
    assert.equal(pst.query(1, 0, 2), 5);
    assert.equal(pst.query(2, 0, 2), 12);
    assert.equal(pst.query(3, 0, 2), 15);
  });

  it("range query on specific version", () => {
    const pst = new PersistentSegTree([1, 2, 3, 4, 5]);
    pst.update(0, 0, 100); // v1: [100,2,3,4,5]
    assert.equal(pst.query(1, 0, 0), 100);
    assert.equal(pst.query(1, 1, 4), 14);
    assert.equal(pst.query(0, 0, 0), 1);
  });

  it("handles single element array", () => {
    const pst = new PersistentSegTree([42]);
    assert.equal(pst.query(0, 0, 0), 42);
    pst.update(0, 0, 99);
    assert.equal(pst.query(1, 0, 0), 99);
    assert.equal(pst.query(0, 0, 0), 42);
  });

  it("version count tracks updates", () => {
    const pst = new PersistentSegTree([1, 2]);
    assert.equal(pst.versionCount(), 1);
    pst.update(0, 0, 5);
    assert.equal(pst.versionCount(), 2);
    pst.update(0, 1, 9);
    assert.equal(pst.versionCount(), 3);
  });
});
