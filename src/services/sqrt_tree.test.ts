import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { SqrtTree } from "./sqrt_tree.js";

describe("SqrtTree", () => {
  it("queries range min in O(1)", () => {
    const a = [3, 1, 4, 1, 5, 9, 2, 6, 5, 3];
    const tree = new SqrtTree(a, Math.min);
    assert.equal(tree.query(0, 9), 1);
    assert.equal(tree.query(2, 4), 1);
    assert.equal(tree.query(5, 7), 2);
    assert.equal(tree.query(7, 9), 3);
  });

  it("queries range max", () => {
    const a = [3, 1, 4, 1, 5, 9, 2, 6];
    const tree = new SqrtTree(a, Math.max);
    assert.equal(tree.query(0, 7), 9);
    assert.equal(tree.query(0, 4), 5);
    assert.equal(tree.query(3, 5), 9);
  });

  it("queries range sum", () => {
    const a = [1, 2, 3, 4, 5];
    const tree = new SqrtTree(a, (a, b) => a + b);
    assert.equal(tree.query(0, 4), 15);
    assert.equal(tree.query(1, 3), 9);
    assert.equal(tree.query(2, 2), 3);
  });

  it("handles single element queries", () => {
    const a = [7, 2, 9, 4];
    const tree = new SqrtTree(a, Math.min);
    for (let i = 0; i < a.length; i++) {
      assert.equal(tree.query(i, i), a[i]);
    }
  });

  it("handles large arrays", () => {
    const n = 1000;
    const a = Array.from({ length: n }, (_, i) => i);
    const tree = new SqrtTree(a, Math.max);
    assert.equal(tree.query(0, n - 1), n - 1);
    assert.equal(tree.query(100, 500), 500);
  });
});
