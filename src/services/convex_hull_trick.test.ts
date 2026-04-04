import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { ConvexHullTrick } from "./convex_hull_trick.js";

describe("ConvexHullTrick", () => {
  it("finds minimum value of linear functions", () => {
    const cht = new ConvexHullTrick();
    // y = 3x + 1
    cht.addLine(3, 1);
    // y = x + 5
    cht.addLine(1, 5);
    // y = -x + 10
    cht.addLine(-1, 10);

    // At x=0: min(1, 5, 10) = 1
    assert.equal(cht.query(0), 1);
    // At x=2: min(7, 7, 8) = 7
    assert.equal(cht.query(2), 7);
    // At x=5: min(16, 10, 5) = 5
    assert.equal(cht.query(5), 5);
    // At x=10: min(31, 15, 0) = 0
    assert.equal(cht.query(10), 0);
  });

  it("handles single line", () => {
    const cht = new ConvexHullTrick();
    cht.addLine(2, 3);
    assert.equal(cht.query(0), 3);
    assert.equal(cht.query(5), 13);
  });

  it("handles lines added in slope order", () => {
    const cht = new ConvexHullTrick();
    // Add lines in decreasing slope order for monotone queries
    cht.addLine(5, 0);
    cht.addLine(3, 4);
    cht.addLine(1, 8);
    cht.addLine(-1, 20);

    assert.equal(cht.query(0), 0);
    assert.equal(cht.query(3), 11); // 5*3=15, 3*3+4=13, 1*3+8=11, -3+20=17 => min=11
  });
});
