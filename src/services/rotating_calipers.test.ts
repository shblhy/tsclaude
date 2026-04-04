import { strict as assert } from "assert";
import { test } from "node:test";
import {
  rotatingCalipers,
  maxDiameter,
  minWidthConvexHull,
  type Point,
} from "./rotating_calipers.js";

test("rotatingCalipers: square diameter", () => {
  const square: Point[] = [
    { x: 0, y: 0 },
    { x: 1, y: 0 },
    { x: 1, y: 1 },
    { x: 0, y: 1 },
  ];
  const hull = rotatingCalipers(square);
  assert.ok(hull.maxDist >= Math.sqrt(2) - 1e-9);
});

test("maxDiameter: triangle", () => {
  const points: Point[] = [
    { x: 0, y: 0 },
    { x: 3, y: 0 },
    { x: 0, y: 4 },
  ];
  const d = maxDiameter(points);
  assert.ok(Math.abs(d - 5) < 1e-9, `Expected 5, got ${d}`);
});

test("maxDiameter: single point", () => {
  const points: Point[] = [{ x: 1, y: 2 }];
  assert.strictEqual(maxDiameter(points), 0);
});

test("maxDiameter: two points", () => {
  const points: Point[] = [
    { x: 0, y: 0 },
    { x: 3, y: 4 },
  ];
  assert.ok(Math.abs(maxDiameter(points) - 5) < 1e-9);
});

test("minWidthConvexHull: rectangle", () => {
  const rect: Point[] = [
    { x: 0, y: 0 },
    { x: 4, y: 0 },
    { x: 4, y: 2 },
    { x: 0, y: 2 },
  ];
  const w = minWidthConvexHull(rect);
  assert.ok(Math.abs(w - 2) < 1e-9, `Expected width 2, got ${w}`);
});

test("rotatingCalipers: collinear points", () => {
  const pts: Point[] = [
    { x: 0, y: 0 },
    { x: 1, y: 0 },
    { x: 2, y: 0 },
    { x: 3, y: 0 },
  ];
  const d = maxDiameter(pts);
  assert.ok(Math.abs(d - 3) < 1e-9);
});
