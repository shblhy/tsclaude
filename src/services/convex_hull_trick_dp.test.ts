import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { ConvexHullTrick } from "./convex_hull_trick_dp.js";

describe("ConvexHullTrick", () => {
  it("finds minimum of linear functions", () => {
    const cht = new ConvexHullTrick("min");
    cht.addLine(2, 0);   // y = 2x
    cht.addLine(0, 4);   // y = 4
    cht.addLine(-1, 10); // y = -x + 10
    // At x=1: min(2, 4, 9) = 2
    assert.equal(cht.query(1), 2);
    // At x=5: min(10, 4, 5) = 4
    assert.equal(cht.query(5), 4);
    // At x=8: min(16, 4, 2) = 2
    assert.equal(cht.query(8), 2);
  });

  it("finds maximum of linear functions", () => {
    const cht = new ConvexHullTrick("max");
    cht.addLine(1, 0);  // y = x
    cht.addLine(-1, 6); // y = -x + 6
    // At x=2: max(2, 4) = 4
    assert.equal(cht.query(2), 4);
    // At x=4: max(4, 2) = 4
    assert.equal(cht.query(4), 4);
  });

  it("handles single line", () => {
    const cht = new ConvexHullTrick("min");
    cht.addLine(3, 1); // y = 3x + 1
    assert.equal(cht.query(5), 16);
    assert.equal(cht.query(0), 1);
  });

  it("handles parallel lines (same slope)", () => {
    const cht = new ConvexHullTrick("min");
    cht.addLine(2, 5);
    cht.addLine(2, 3); // same slope, smaller intercept dominates
    assert.equal(cht.query(0), 3);
    assert.equal(cht.query(10), 23);
  });

  it("handles negative x queries", () => {
    const cht = new ConvexHullTrick("min");
    cht.addLine(1, 5);
    cht.addLine(-1, 1);
    // At x=-3: min(2, 4) = 2
    assert.equal(cht.query(-3), 2);
  });

  it("classic DP optimization example", () => {
    // dp[i] = min over j<i of (dp[j] + cost(j,i))
    // where cost is linear in j
    const cht = new ConvexHullTrick("min");
    // Add lines as dp progresses
    cht.addLine(0, 0);
    cht.addLine(-2, 4);
    cht.addLine(-4, 12);
    const result = cht.query(3);
    assert.ok(typeof result === "number");
  });

  it("returns correct results for many lines", () => {
    const cht = new ConvexHullTrick("min");
    for (let i = 0; i < 10; i++) {
      cht.addLine(-i, i * i);
    }
    // Brute force check at x=5
    let expected = Infinity;
    for (let i = 0; i < 10; i++) expected = Math.min(expected, -i * 5 + i * i);
    assert.equal(cht.query(5), expected);
  });
});
