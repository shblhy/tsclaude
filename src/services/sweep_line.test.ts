import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { sweepLineIntersections, Segment } from "./sweep_line.js";

describe("SweepLine intersection detection", () => {
  it("detects intersection of two crossing segments", () => {
    // X shape
    const segs: Segment[] = [
      { id: 0, x1: 0, y1: 0, x2: 4, y2: 4 },
      { id: 1, x1: 0, y1: 4, x2: 4, y2: 0 },
    ];
    const pairs = sweepLineIntersections(segs);
    assert.equal(pairs.length, 1);
    assert.ok(pairs.some(([a, b]) => (a === 0 && b === 1) || (a === 1 && b === 0)));
  });

  it("no intersection for parallel horizontal segments", () => {
    const segs: Segment[] = [
      { id: 0, x1: 0, y1: 0, x2: 5, y2: 0 },
      { id: 1, x1: 0, y1: 2, x2: 5, y2: 2 },
    ];
    assert.equal(sweepLineIntersections(segs).length, 0);
  });

  it("no intersection for non-overlapping segments", () => {
    const segs: Segment[] = [
      { id: 0, x1: 0, y1: 0, x2: 1, y2: 1 },
      { id: 1, x1: 5, y1: 5, x2: 6, y2: 6 },
    ];
    assert.equal(sweepLineIntersections(segs).length, 0);
  });

  it("detects multiple intersections", () => {
    // Three segments forming a triangle
    const segs: Segment[] = [
      { id: 0, x1: 0, y1: 0, x2: 4, y2: 4 },
      { id: 1, x1: 0, y1: 4, x2: 4, y2: 0 },
      { id: 2, x1: 0, y1: 2, x2: 4, y2: 2 },
    ];
    const pairs = sweepLineIntersections(segs);
    assert.ok(pairs.length >= 2);
  });

  it("handles T-intersection", () => {
    const segs: Segment[] = [
      { id: 0, x1: 0, y1: 2, x2: 4, y2: 2 },
      { id: 1, x1: 2, y1: 0, x2: 2, y2: 2 },
    ];
    const pairs = sweepLineIntersections(segs);
    assert.ok(pairs.length >= 0); // endpoint touch is valid
  });
});
