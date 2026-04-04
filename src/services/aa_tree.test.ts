import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { AATree } from "./aa_tree.js";

describe("AATree", () => {
  it("inserts and contains elements", () => {
    const tree = new AATree<number>();
    tree.insert(5);
    tree.insert(3);
    tree.insert(8);
    assert.equal(tree.contains(5), true);
    assert.equal(tree.contains(3), true);
    assert.equal(tree.contains(8), true);
    assert.equal(tree.contains(6), false);
  });

  it("deletes elements", () => {
    const tree = new AATree<number>();
    tree.insert(5);
    tree.insert(3);
    tree.insert(8);
    tree.delete(3);
    assert.equal(tree.contains(3), false);
    assert.equal(tree.contains(5), true);
    assert.equal(tree.contains(8), true);
  });

  it("maintains sorted order", () => {
    const tree = new AATree<number>();
    [7, 3, 9, 1, 5, 8, 10].forEach(v => tree.insert(v));
    assert.deepEqual(tree.toSortedArray(), [1, 3, 5, 7, 8, 9, 10]);
  });

  it("returns size", () => {
    const tree = new AATree<number>();
    assert.equal(tree.size(), 0);
    tree.insert(1);
    tree.insert(2);
    assert.equal(tree.size(), 2);
    tree.delete(1);
    assert.equal(tree.size(), 1);
  });

  it("finds min and max", () => {
    const tree = new AATree<number>();
    [4, 2, 6, 1, 3, 5, 7].forEach(v => tree.insert(v));
    assert.equal(tree.min(), 1);
    assert.equal(tree.max(), 7);
  });

  it("handles duplicate inserts gracefully", () => {
    const tree = new AATree<number>();
    tree.insert(5);
    tree.insert(5);
    assert.equal(tree.size(), 1);
  });
});
