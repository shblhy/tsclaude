import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { AVLTreeLazyDeletion } from "./avl_tree_lazy_deletion.js";

describe("AVLTreeLazyDeletion", () => {
  it("should insert and search elements", () => {
    const tree = new AVLTreeLazyDeletion<number>();
    tree.insert(5);
    tree.insert(3);
    tree.insert(7);
    assert.equal(tree.search(5), true);
    assert.equal(tree.search(3), true);
    assert.equal(tree.search(10), false);
  });

  it("should lazy delete elements", () => {
    const tree = new AVLTreeLazyDeletion<number>();
    tree.insert(5);
    tree.insert(3);
    tree.delete(5);
    assert.equal(tree.search(5), false);
    assert.equal(tree.search(3), true);
  });

  it("should return size excluding deleted", () => {
    const tree = new AVLTreeLazyDeletion<number>();
    tree.insert(1);
    tree.insert(2);
    tree.insert(3);
    tree.delete(2);
    assert.equal(tree.size(), 2);
  });

  it("should handle toSortedArray", () => {
    const tree = new AVLTreeLazyDeletion<number>();
    tree.insert(3);
    tree.insert(1);
    tree.insert(2);
    tree.delete(1);
    assert.deepEqual(tree.toSortedArray(), [2, 3]);
  });
});
