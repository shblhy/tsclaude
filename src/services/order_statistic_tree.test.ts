import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { OrderStatisticTree } from "./order_statistic_tree.js";

describe("OrderStatisticTree", () => {
  it("finds kth smallest element", () => {
    const tree = new OrderStatisticTree<number>();
    [5, 2, 8, 1, 4].forEach((v) => tree.insert(v));
    assert.equal(tree.kthSmallest(1), 1);
    assert.equal(tree.kthSmallest(2), 2);
    assert.equal(tree.kthSmallest(3), 4);
    assert.equal(tree.kthSmallest(5), 8);
  });

  it("gets rank of element", () => {
    const tree = new OrderStatisticTree<number>();
    [5, 2, 8, 1, 4].forEach((v) => tree.insert(v));
    assert.equal(tree.rank(1), 1);
    assert.equal(tree.rank(4), 3);
    assert.equal(tree.rank(8), 5);
  });

  it("maintains size after deletion", () => {
    const tree = new OrderStatisticTree<number>();
    [3, 1, 4, 1, 5].forEach((v) => tree.insert(v));
    assert.equal(tree.size(), 5);
    tree.delete(1);
    assert.equal(tree.size(), 4);
  });

  it("returns undefined for out-of-bounds kth", () => {
    const tree = new OrderStatisticTree<number>();
    tree.insert(1);
    assert.equal(tree.kthSmallest(0), undefined);
    assert.equal(tree.kthSmallest(2), undefined);
  });

  it("handles duplicates in rank", () => {
    const tree = new OrderStatisticTree<number>();
    [3, 3, 3].forEach((v) => tree.insert(v));
    assert.equal(tree.kthSmallest(1), 3);
    assert.equal(tree.kthSmallest(2), 3);
    assert.equal(tree.rank(3), 1);
  });
});
