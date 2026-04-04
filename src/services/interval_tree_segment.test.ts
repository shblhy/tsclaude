import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { IntervalTreeSegment } from "./interval_tree_segment.js";

describe("IntervalTreeSegment", () => {
  it("finds all intervals overlapping a point", () => {
    const tree = new IntervalTreeSegment<string>();
    tree.insert(1, 5, "A");
    tree.insert(3, 8, "B");
    tree.insert(10, 15, "C");
    const res = tree.queryPoint(4);
    assert.ok(res.includes("A"));
    assert.ok(res.includes("B"));
    assert.ok(!res.includes("C"));
  });

  it("finds intervals overlapping a range", () => {
    const tree = new IntervalTreeSegment<number>();
    tree.insert(0, 10, 1);
    tree.insert(5, 15, 2);
    tree.insert(20, 30, 3);
    const res = tree.queryRange(8, 12);
    assert.ok(res.includes(1));
    assert.ok(res.includes(2));
    assert.ok(!res.includes(3));
  });

  it("exact endpoints count as overlapping", () => {
    const tree = new IntervalTreeSegment<string>();
    tree.insert(3, 7, "X");
    assert.ok(tree.queryPoint(3).includes("X"));
    assert.ok(tree.queryPoint(7).includes("X"));
  });

  it("no overlap returns empty", () => {
    const tree = new IntervalTreeSegment<string>();
    tree.insert(1, 2, "A");
    assert.deepEqual(tree.queryPoint(5), []);
  });

  it("handles many intervals correctly", () => {
    const tree = new IntervalTreeSegment<number>();
    for (let i = 0; i < 20; i++) tree.insert(i, i + 3, i);
    const res = tree.queryPoint(10);
    // Intervals 7,8,9,10 should all contain point 10
    assert.ok(res.includes(7));
    assert.ok(res.includes(10));
  });
});
