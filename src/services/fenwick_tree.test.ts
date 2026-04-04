import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { FenwickTree } from "./fenwick_tree.ts";

describe("FenwickTree", () => {
  it("should compute prefix sums", () => {
    const tree = new FenwickTree(5);
    tree.update(1, 1); tree.update(2, 2); tree.update(3, 3);
    assert.strictEqual(tree.prefixSum(3), 6);
  });

  it("should compute range sums", () => {
    const tree = new FenwickTree(5);
    [1,2,3,4,5].forEach((v, i) => tree.update(i + 1, v));
    assert.strictEqual(tree.rangeSum(2, 4), 9);
  });

  it("should update values", () => {
    const tree = new FenwickTree(3);
    tree.update(1, 5);
    tree.update(1, -2);
    assert.strictEqual(tree.prefixSum(1), 3);
  });
});
