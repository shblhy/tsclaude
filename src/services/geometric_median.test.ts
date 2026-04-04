import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { geometricMedian, GeometricMedianWeighted } from "./geometric_median.js";

describe("GeometricMedian", () => {
  it("finds geometric median of collinear points", () => {
    // Points on a line: median should be near the midpoint
    const points = [[0, 0], [1, 0], [2, 0], [10, 0]];
    const [mx, my] = geometricMedian(points);
    assert.ok(mx >= 0 && mx <= 10, `x=${mx} out of range`);
    assert.ok(Math.abs(my) < 1e-4, `y=${my} not near 0`);
  });

  it("finds geometric median of symmetric points", () => {
    // 4 corners of a square: median is center
    const points = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
    const [mx, my] = geometricMedian(points);
    assert.ok(Math.abs(mx) < 1e-4, `x=${mx}`);
    assert.ok(Math.abs(my) < 1e-4, `y=${my}`);
  });

  it("handles single point", () => {
    const [mx, my] = geometricMedian([[3, 4]]);
    assert.ok(Math.abs(mx - 3) < 1e-4);
    assert.ok(Math.abs(my - 4) < 1e-4);
  });

  it("handles two points", () => {
    // Geometric median of two points is any point on segment, minimize total distance
    // With equal weight: anywhere on segment [0,0]-[2,0] gives equal sum; Weiszfeld converges to midpoint
    const [mx] = geometricMedian([[0, 0], [2, 0]]);
    assert.ok(mx >= -0.1 && mx <= 2.1, `x=${mx} out of range`);
  });

  it("weighted geometric median favors heavy points", () => {
    const wgm = new GeometricMedianWeighted();
    wgm.addPoint([0, 0], 1);
    wgm.addPoint([10, 0], 10); // 10x heavier
    const [mx] = wgm.compute();
    assert.ok(mx > 5, `weighted median x=${mx} should be closer to heavy point`);
  });
});
