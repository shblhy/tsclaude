import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { convexHull, Point } from "./convex_hull.js";

describe("convexHull", () => {
  it("computes hull for simple triangle", () => {
    const pts: Point[] = [
      { x: 0, y: 0 }, { x: 4, y: 0 }, { x: 2, y: 4 }
    ];
    const hull = convexHull(pts);
    assert.equal(hull.length, 3);
  });

  it("excludes interior points", () => {
    const pts: Point[] = [
      { x: 0, y: 0 }, { x: 4, y: 0 }, { x: 2, y: 4 },
      { x: 2, y: 1 } // interior
    ];
    const hull = convexHull(pts);
    assert.equal(hull.length, 3);
    assert.ok(!hull.some((p) => p.x === 2 && p.y === 1));
  });

  it("handles collinear points", () => {
    const pts: Point[] = [
      { x: 0, y: 0 }, { x: 1, y: 0 }, { x: 2, y: 0 },
      { x: 1, y: 1 }
    ];
    const hull = convexHull(pts);
    assert.ok(hull.length >= 3);
  });

  it("returns empty for < 3 points", () => {
    assert.equal(convexHull([{ x: 0, y: 0 }, { x: 1, y: 1 }]).length, 0);
  });
});
