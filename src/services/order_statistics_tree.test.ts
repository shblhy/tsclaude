import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { OrderStatisticsTree } from "./order_statistics_tree.js";

describe("OrderStatisticsTree", () => {
  it("inserts and finds kth smallest", () => {
    const t = new OrderStatisticsTree<number>();
    [5, 3, 7, 1, 4, 6, 8].forEach((v) => t.insert(v));
    // Sorted: [1, 3, 4, 5, 6, 7, 8]
    assert.equal(t.kthSmallest(1), 1);
    assert.equal(t.kthSmallest(2), 3);
    assert.equal(t.kthSmallest(4), 5);
    assert.equal(t.kthSmallest(7), 8);
  });

  it("counts elements less than value", () => {
    const t = new OrderStatisticsTree<number>();
    [1, 3, 5, 7, 9].forEach((v) => t.insert(v));
    assert.equal(t.countLess(5), 2);   // 1, 3
    assert.equal(t.countLess(1), 0);
    assert.equal(t.countLess(10), 5);
  });

  it("deletes elements", () => {
    const t = new OrderStatisticsTree<number>();
    [1, 2, 3, 4, 5].forEach((v) => t.insert(v));
    t.delete(3);
    // Sorted: [1, 2, 4, 5]
    assert.equal(t.kthSmallest(3), 4);
    assert.equal(t.size(), 4);
  });

  it("handles duplicates", () => {
    const t = new OrderStatisticsTree<number>();
    [2, 2, 2].forEach((v) => t.insert(v));
    assert.equal(t.size(), 3);
    assert.equal(t.kthSmallest(1), 2);
    assert.equal(t.kthSmallest(2), 2);
  });

  it("reports correct size", () => {
    const t = new OrderStatisticsTree<number>();
    assert.equal(t.size(), 0);
    t.insert(1);
    t.insert(2);
    assert.equal(t.size(), 2);
  });
});
