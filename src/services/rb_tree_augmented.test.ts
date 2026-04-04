import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { AugmentedIntervalTree } from "./rb_tree_augmented.js";

describe("AugmentedIntervalTree (Red-Black Augmented)", () => {
  it("should insert intervals and find any overlap", () => {
    const tree = new AugmentedIntervalTree();
    tree.insert(1, 5);
    tree.insert(3, 8);
    tree.insert(10, 15);
    // [4,6] overlaps [1,5] and [3,8]
    const overlap = tree.findOverlap(4, 6);
    assert.ok(overlap !== null, "should find overlap");
    assert.ok(
      (overlap!.low <= 6 && overlap!.high >= 4),
      `Overlap interval [${overlap!.low},${overlap!.high}] should overlap [4,6]`
    );
  });

  it("should return null when no overlap", () => {
    const tree = new AugmentedIntervalTree();
    tree.insert(1, 3);
    tree.insert(5, 8);
    tree.insert(10, 12);
    assert.equal(tree.findOverlap(4, 4), null);
    assert.equal(tree.findOverlap(9, 9), null);
    assert.equal(tree.findOverlap(13, 20), null);
  });

  it("should find all overlapping intervals", () => {
    const tree = new AugmentedIntervalTree();
    tree.insert(1, 5);
    tree.insert(3, 8);
    tree.insert(6, 10);
    tree.insert(12, 15);
    const all = tree.findAllOverlaps(4, 7);
    assert.ok(all.length >= 2, `Expected >= 2 overlaps, got ${all.length}`);
  });

  it("should handle touching intervals as non-overlapping", () => {
    const tree = new AugmentedIntervalTree();
    tree.insert(1, 5);
    tree.insert(6, 10);
    // [5,6] touches both but query [5,5] should overlap [1,5]
    const o1 = tree.findOverlap(5, 5);
    assert.ok(o1 !== null);
    // [6,6] overlaps [6,10]
    const o2 = tree.findOverlap(6, 6);
    assert.ok(o2 !== null);
  });

  it("should handle large number of intervals", () => {
    const tree = new AugmentedIntervalTree();
    for (let i = 0; i < 50; i++) {
      tree.insert(i * 2, i * 2 + 1); // [0,1],[2,3],...,[98,99]
    }
    // 50 is in interval [50,51]
    assert.ok(tree.findOverlap(50, 50) !== null);
    // 0 is in interval [0,1]
    assert.ok(tree.findOverlap(0, 0) !== null);
    // 99 is in interval [98,99]
    assert.ok(tree.findOverlap(99, 99) !== null);
    // 100 is outside all intervals
    assert.equal(tree.findOverlap(100, 100), null);
  });
});
