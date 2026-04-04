import { strict as assert } from "assert";
import { test } from "node:test";
import { chanConvexHull } from "./chan_convex_hull.js";

test("chanConvexHull: square corners", () => {
  const pts = [
    { x: 0, y: 0 }, { x: 1, y: 0 }, { x: 1, y: 1 }, { x: 0, y: 1 },
    { x: 0.5, y: 0.5 },
  ];
  const hull = chanConvexHull(pts);
  assert.equal(hull.length, 4);
});

test("chanConvexHull: collinear points", () => {
  const pts = [
    { x: 0, y: 0 }, { x: 1, y: 1 }, { x: 2, y: 2 }, { x: 3, y: 3 },
  ];
  const hull = chanConvexHull(pts);
  assert.equal(hull.length, 2);
});

test("chanConvexHull: single point", () => {
  const hull = chanConvexHull([{ x: 5, y: 3 }]);
  assert.equal(hull.length, 1);
});

test("chanConvexHull: triangle", () => {
  const pts = [
    { x: 0, y: 0 }, { x: 4, y: 0 }, { x: 2, y: 3 },
    { x: 2, y: 1 }, { x: 1, y: 0.5 },
  ];
  const hull = chanConvexHull(pts);
  assert.equal(hull.length, 3);
});

test("chanConvexHull: circle of 12 points", () => {
  const pts = Array.from({ length: 12 }, (_, i) => ({
    x: Math.cos((2 * Math.PI * i) / 12),
    y: Math.sin((2 * Math.PI * i) / 12),
  }));
  // Add interior points
  pts.push({ x: 0, y: 0 }, { x: 0.1, y: 0.1 });
  const hull = chanConvexHull(pts);
  assert.equal(hull.length, 12);
});
