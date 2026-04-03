import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { AVLTree } from "./avl_tree.js";

describe("AVLTree", () => {
  it("should insert and search", () => {
    const tree = new AVLTree<number>();
    tree.insert(5);
    tree.insert(3);
    tree.insert(7);
    assert.equal(tree.contains(5), true);
    assert.equal(tree.contains(3), true);
    assert.equal(tree.contains(7), true);
    assert.equal(tree.contains(4), false);
  });

  it("should maintain sorted order (inorder)", () => {
    const tree = new AVLTree<number>();
    [5, 3, 7, 1, 4, 6, 8].forEach(n => tree.insert(n));
    assert.deepEqual(tree.inorder(), [1, 3, 4, 5, 6, 7, 8]);
  });

  it("should remain balanced after many inserts", () => {
    const tree = new AVLTree<number>();
    for (let i = 1; i <= 15; i++) tree.insert(i);
    assert.ok(tree.height() <= 5); // balanced height
    assert.equal(tree.size(), 15);
  });

  it("should delete nodes", () => {
    const tree = new AVLTree<number>();
    [5, 3, 7, 1, 4].forEach(n => tree.insert(n));
    tree.delete(3);
    assert.equal(tree.contains(3), false);
    assert.equal(tree.contains(1), true);
    assert.equal(tree.contains(4), true);
  });

  it("should find min and max", () => {
    const tree = new AVLTree<number>();
    [5, 3, 7, 1, 9].forEach(n => tree.insert(n));
    assert.equal(tree.min(), 1);
    assert.equal(tree.max(), 9);
  });

  it("should handle duplicate inserts gracefully", () => {
    const tree = new AVLTree<number>();
    tree.insert(5);
    tree.insert(5);
    assert.equal(tree.size(), 1);
  });
});
