import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { TangoTree } from "./tango_tree.js";

describe("TangoTree", () => {
  it("should insert and search elements", () => {
    const tree = new TangoTree<number>();
    tree.insert(5);
    tree.insert(3);
    tree.insert(7);
    tree.insert(1);
    tree.insert(9);
    assert.equal(tree.search(5), true);
    assert.equal(tree.search(3), true);
    assert.equal(tree.search(9), true);
    assert.equal(tree.search(4), false);
  });

  it("should maintain sorted order via inorder traversal", () => {
    const tree = new TangoTree<number>();
    [4, 2, 6, 1, 3, 5, 7].forEach((v) => tree.insert(v));
    const result = tree.inorder();
    assert.deepEqual(result, [1, 2, 3, 4, 5, 6, 7]);
  });

  it("should handle duplicate inserts gracefully", () => {
    const tree = new TangoTree<number>();
    tree.insert(10);
    tree.insert(10);
    const result = tree.inorder();
    assert.deepEqual(result, [10]);
  });

  it("should handle access sequence and return correct search results", () => {
    const tree = new TangoTree<number>();
    [10, 5, 15, 3, 7, 12, 20].forEach((v) => tree.insert(v));
    // Simulate access pattern
    assert.equal(tree.access(10), true);
    assert.equal(tree.access(5), true);
    assert.equal(tree.access(99), false);
  });

  it("should work with string keys", () => {
    const tree = new TangoTree<string>();
    tree.insert("banana");
    tree.insert("apple");
    tree.insert("cherry");
    assert.equal(tree.search("apple"), true);
    assert.equal(tree.search("mango"), false);
    assert.deepEqual(tree.inorder(), ["apple", "banana", "cherry"]);
  });
});
