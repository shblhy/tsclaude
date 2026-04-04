import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { RedBlackTree } from "./red_black_tree.ts";

describe("RedBlackTree", () => {
  it("should insert and search", () => {
    const tree = new RedBlackTree<number>();
    tree.insert(5); tree.insert(3); tree.insert(7);
    assert.strictEqual(tree.contains(3), true);
    assert.strictEqual(tree.contains(9), false);
  });

  it("should maintain sorted order", () => {
    const tree = new RedBlackTree<number>();
    [4, 2, 6, 1, 3, 5, 7].forEach(v => tree.insert(v));
    assert.deepStrictEqual(tree.toArray(), [1,2,3,4,5,6,7]);
  });

  it("should report size", () => {
    const tree = new RedBlackTree<number>();
    tree.insert(1); tree.insert(2);
    assert.strictEqual(tree.size, 2);
  });
});
