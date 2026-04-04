import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { IntervalTreeStabbing } from "./interval_tree_stabbing.js";

describe("IntervalTreeStabbing", () => {
  it("should find intervals containing a point", () => {
    const tree = new IntervalTreeStabbing();
    tree.add(1, 5, "a");
    tree.add(3, 8, "b");
    tree.add(6, 10, "c");
    const result = tree.stab(4);
    assert.ok(result.includes("a"));
    assert.ok(result.includes("b"));
    assert.ok(!result.includes("c"));
  });

  it("should handle point at endpoint", () => {
    const tree = new IntervalTreeStabbing();
    tree.add(1, 5, "x");
    assert.ok(tree.stab(1).includes("x"));
    assert.ok(tree.stab(5).includes("x"));
    assert.ok(!tree.stab(6).includes("x"));
  });

  it("should return empty for no matches", () => {
    const tree = new IntervalTreeStabbing();
    tree.add(1, 3, "a");
    assert.deepEqual(tree.stab(5), []);
  });

  it("should handle many intervals", () => {
    const tree = new IntervalTreeStabbing();
    for (let i = 0; i < 10; i++) tree.add(i, i + 5, `i${i}`);
    const result = tree.stab(5);
    assert.ok(result.length >= 5); // intervals 0-5,1-6,2-7,3-8,4-9,5-10
  });
});
