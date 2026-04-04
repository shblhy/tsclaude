import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { LiChaoTree } from "./lichao_tree.js";

describe("LiChaoTree", () => {
  it("queries minimum of linear functions", () => {
    const lct = new LiChaoTree(-100, 100);
    lct.addLine(1, 0);  // y = x
    lct.addLine(-1, 4); // y = -x + 4
    // At x=0: min(0, 4) = 0
    assert.equal(lct.query(0), 0);
    // At x=3: min(3, 1) = 1
    assert.equal(lct.query(3), 1);
  });

  it("handles line segments", () => {
    const lct = new LiChaoTree(0, 10);
    lct.addSegment(2, 0, 0, 5);   // y=2x+0 valid [0,5]
    lct.addSegment(-1, 10, 5, 10); // y=-x+10 valid [5,10]
    assert.equal(lct.query(2), 4);
    assert.equal(lct.query(8), 2);
  });

  it("returns Infinity for empty tree", () => {
    const lct = new LiChaoTree(0, 100);
    assert.equal(lct.query(50), Infinity);
  });

  it("handles many lines", () => {
    const lct = new LiChaoTree(-50, 50);
    for (let i = -5; i <= 5; i++) {
      lct.addLine(i, i * i); // y = i*x + i^2
    }
    // Brute force check
    const x = 3;
    let expected = Infinity;
    for (let i = -5; i <= 5; i++) expected = Math.min(expected, i * x + i * i);
    assert.equal(lct.query(x), expected);
  });

  it("handles single line", () => {
    const lct = new LiChaoTree(0, 10);
    lct.addLine(3, -5);
    assert.equal(lct.query(4), 7);
    assert.equal(lct.query(0), -5);
  });

  it("handles horizontal lines", () => {
    const lct = new LiChaoTree(0, 100);
    lct.addLine(0, 7);
    lct.addLine(0, 3);
    assert.equal(lct.query(50), 3);
  });

  it("handles steep lines", () => {
    const lct = new LiChaoTree(-10, 10);
    lct.addLine(100, 0);
    lct.addLine(-100, 0);
    lct.addLine(0, 1);
    // At x=0: min(0, 0, 1) = 0
    assert.equal(lct.query(0), 0);
    // At x=5: min(500, -500, 1) = -500
    assert.equal(lct.query(5), -500);
  });
});
