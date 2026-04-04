import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { ConvexHullTrickDynamic } from "./convex_hull_trick_dynamic.js";

describe("ConvexHullTrickDynamic", () => {
  it("should find minimum value for lines", () => {
    const cht = new ConvexHullTrickDynamic();
    cht.addLine(2, 0);  // y = 2x
    cht.addLine(0, 3);  // y = 3
    cht.addLine(-1, 5); // y = -x + 5
    // At x=0: min(0, 3, 5) = 0
    assert.equal(cht.query(0), 0);
    // At x=1: min(2, 3, 4) = 2
    assert.equal(cht.query(1), 2);
    // At x=4: min(8, 3, 1) = 1
    assert.equal(cht.query(4), 1);
  });

  it("should handle single line", () => {
    const cht = new ConvexHullTrickDynamic();
    cht.addLine(3, 1);
    assert.equal(cht.query(2), 7); // 3*2+1 = 7
  });

  it("should handle parallel lines", () => {
    const cht = new ConvexHullTrickDynamic();
    cht.addLine(2, 5);
    cht.addLine(2, 3); // same slope, smaller intercept
    assert.equal(cht.query(0), 3);
    assert.equal(cht.query(10), 23);
  });

  it("should work with negative x", () => {
    const cht = new ConvexHullTrickDynamic();
    cht.addLine(1, 0);
    cht.addLine(-1, 0);
    assert.equal(cht.query(-5), -5); // min(1*-5, -1*-5) = min(-5, 5) = -5
    assert.equal(cht.query(5), -5);  // min(5, -5) = -5
  });
});
