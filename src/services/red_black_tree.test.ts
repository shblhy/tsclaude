import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { RedBlackTree } from "./red_black_tree.js";

describe("RedBlackTree", () => {
  it("should insert and search", () => {
    const tree = new RedBlackTree<number>();
    tree.insert(10);
    tree.insert(5);
    tree.insert(15);
    assert.equal(tree.contains(10), true);
    assert.equal(tree.contains(5), true);
    assert.equal(tree.contains(20), false);
  });

  it("should maintain sorted order", () => {
    const tree = new RedBlackTree<number>();
    [8, 3, 10, 1, 6, 14, 4, 7, 13].forEach(n => tree.insert(n));
    assert.deepEqual(tree.inorder(), [1, 3, 4, 6, 7, 8, 10, 13, 14]);
  });

  it("should keep height balanced after sequential inserts", () => {
    const tree = new RedBlackTree<number>();
    for (let i = 1; i <= 31; i++) tree.insert(i);
    // Max height of red-black tree with n nodes is 2*log2(n+1)
    assert.ok(tree.height() <= 10);
    assert.equal(tree.size(), 31);
  });

  it("should ignore duplicate inserts", () => {
    const tree = new RedBlackTree<number>();
    tree.insert(5);
    tree.insert(5);
    assert.equal(tree.size(), 1);
  });

  it("should find min and max", () => {
    const tree = new RedBlackTree<number>();
    [7, 2, 11, 1, 14].forEach(n => tree.insert(n));
    assert.equal(tree.min(), 1);
    assert.equal(tree.max(), 14);
  });

  it("should return undefined min/max for empty tree", () => {
    const tree = new RedBlackTree<number>();
    assert.equal(tree.min(), undefined);
    assert.equal(tree.max(), undefined);
  });
});
