import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { ChthollyTree } from "./chtholly_tree.js";

describe("ChthollyTree (ODT)", () => {
  it("should assign and query ranges", () => {
    const tree = new ChthollyTree<number>(0, 9, 0);
    tree.assign(2, 5, 7);
    assert.equal(tree.get(2), 7);
    assert.equal(tree.get(5), 7);
    assert.equal(tree.get(1), 0);
    assert.equal(tree.get(6), 0);
  });

  it("should handle overlapping assignments", () => {
    const tree = new ChthollyTree<number>(0, 9, 0);
    tree.assign(0, 9, 1);
    tree.assign(3, 6, 2);
    assert.equal(tree.get(0), 1);
    assert.equal(tree.get(3), 2);
    assert.equal(tree.get(6), 2);
    assert.equal(tree.get(7), 1);
  });

  it("should enumerate intervals in a range", () => {
    const tree = new ChthollyTree<number>(0, 9, 0);
    tree.assign(0, 3, 1);
    tree.assign(4, 7, 2);
    tree.assign(8, 9, 3);
    const intervals = tree.enumerate(0, 9);
    assert.equal(intervals.length, 3);
    assert.deepEqual(intervals[0], { l: 0, r: 3, val: 1 });
    assert.deepEqual(intervals[1], { l: 4, r: 7, val: 2 });
    assert.deepEqual(intervals[2], { l: 8, r: 9, val: 3 });
  });

  it("should add value to a range", () => {
    const tree = new ChthollyTree<number>(1, 5, 10);
    tree.add(2, 4, 5);
    assert.equal(tree.get(1), 10);
    assert.equal(tree.get(2), 15);
    assert.equal(tree.get(4), 15);
    assert.equal(tree.get(5), 10);
  });

  it("should count intervals after multiple operations", () => {
    const tree = new ChthollyTree<number>(0, 9, 0);
    tree.assign(0, 9, 0); // one big interval
    tree.assign(0, 4, 1);
    tree.assign(5, 9, 2);
    const intervals = tree.enumerate(0, 9);
    assert.equal(intervals.length, 2);
  });
});
