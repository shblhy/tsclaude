import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { ZipTree } from "./zip_tree.js";

describe("ZipTree", () => {
  it("inserts and contains elements", () => {
    const zt = new ZipTree<number>();
    zt.insert(5);
    zt.insert(3);
    zt.insert(8);
    assert.equal(zt.contains(5), true);
    assert.equal(zt.contains(3), true);
    assert.equal(zt.contains(8), true);
    assert.equal(zt.contains(7), false);
  });

  it("deletes elements", () => {
    const zt = new ZipTree<number>();
    zt.insert(5);
    zt.insert(3);
    zt.insert(8);
    zt.delete(3);
    assert.equal(zt.contains(3), false);
    assert.equal(zt.contains(5), true);
  });

  it("finds min and max", () => {
    const zt = new ZipTree<number>();
    zt.insert(5);
    zt.insert(3);
    zt.insert(8);
    zt.insert(1);
    zt.insert(10);
    assert.equal(zt.min(), 1);
    assert.equal(zt.max(), 10);
  });

  it("returns size", () => {
    const zt = new ZipTree<number>();
    assert.equal(zt.size(), 0);
    zt.insert(1);
    zt.insert(2);
    zt.insert(3);
    assert.equal(zt.size(), 3);
    zt.delete(2);
    assert.equal(zt.size(), 2);
  });

  it("inorder traversal is sorted", () => {
    const zt = new ZipTree<number>();
    const vals = [5, 2, 8, 1, 3, 7, 9];
    for (const v of vals) zt.insert(v);
    assert.deepEqual(zt.toSortedArray(), [1, 2, 3, 5, 7, 8, 9]);
  });

  it("finds predecessor and successor", () => {
    const zt = new ZipTree<number>();
    [10, 20, 30, 40, 50].forEach(v => zt.insert(v));
    assert.equal(zt.predecessor(35), 30);
    assert.equal(zt.successor(35), 40);
    assert.equal(zt.predecessor(10), null);
    assert.equal(zt.successor(50), null);
  });
});
