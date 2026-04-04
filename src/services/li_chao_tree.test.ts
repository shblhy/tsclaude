import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { LiChaoTree } from "./li_chao_tree.js";

describe("LiChaoTree", () => {
  it("should find minimum line value at a point", () => {
    const tree = new LiChaoTree(-10, 10);
    tree.addLine(1, 0);   // y = x
    tree.addLine(-1, 0);  // y = -x
    // At x=3: y=x gives 3, y=-x gives -3 => min is -3
    assert.equal(tree.queryMin(3), -3);
    // At x=-3: y=x gives -3, y=-x gives 3 => min is -3
    assert.equal(tree.queryMin(-3), -3);
  });

  it("should handle multiple lines", () => {
    const tree = new LiChaoTree(0, 10);
    tree.addLine(2, 0);    // y = 2x
    tree.addLine(-2, 10);  // y = -2x + 10
    tree.addLine(0, 3);    // y = 3
    // At x=0: 0, 10, 3 => min is 0
    assert.equal(tree.queryMin(0), 0);
    // At x=10: 20, -10, 3 => min is -10
    assert.equal(tree.queryMin(10), -10);
    // At x=5: 10, 0, 3 => min is 0
    assert.equal(tree.queryMin(5), 0);
  });

  it("should handle single line", () => {
    const tree = new LiChaoTree(-5, 5);
    tree.addLine(3, -2);  // y = 3x - 2
    assert.equal(tree.queryMin(0), -2);
    assert.equal(tree.queryMin(2), 4);
  });

  it("should handle parallel lines (same slope)", () => {
    const tree = new LiChaoTree(0, 10);
    tree.addLine(1, 5);   // y = x + 5
    tree.addLine(1, 2);   // y = x + 2 (smaller intercept, always better)
    assert.equal(tree.queryMin(0), 2);
    assert.equal(tree.queryMin(5), 7);
  });
});
