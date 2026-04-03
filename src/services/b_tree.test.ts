import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { BTree } from "./b_tree.js";

describe("BTree", () => {
  it("should insert and search", () => {
    const tree = new BTree<number>(3);
    [10, 20, 5, 6, 12, 30, 7, 17].forEach(n => tree.insert(n));
    assert.equal(tree.contains(10), true);
    assert.equal(tree.contains(6), true);
    assert.equal(tree.contains(99), false);
  });

  it("should maintain sorted inorder", () => {
    const tree = new BTree<number>(2);
    [8, 3, 10, 1, 6, 14, 4, 7, 13].forEach(n => tree.insert(n));
    assert.deepEqual(tree.inorder(), [1, 3, 4, 6, 7, 8, 10, 13, 14]);
  });

  it("should handle many inserts", () => {
    const tree = new BTree<number>(3);
    for (let i = 1; i <= 50; i++) tree.insert(i);
    assert.equal(tree.size(), 50);
    for (let i = 1; i <= 50; i++) assert.equal(tree.contains(i), true);
  });

  it("should ignore duplicates", () => {
    const tree = new BTree<number>(2);
    tree.insert(5);
    tree.insert(5);
    assert.equal(tree.size(), 1);
  });

  it("should work with minimum degree 2 (order 4)", () => {
    const tree = new BTree<number>(2);
    [3, 1, 7, 5, 9, 2, 4, 6, 8].forEach(n => tree.insert(n));
    assert.deepEqual(tree.inorder(), [1, 2, 3, 4, 5, 6, 7, 8, 9]);
  });
});
