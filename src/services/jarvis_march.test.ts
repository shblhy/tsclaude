import { strict as assert } from "assert";
import { test } from "node:test";
import { jarvisMarch, type Point } from "./jarvis_march.js";

test("jarvisMarch: square", () => {
  const pts: Point[] = [
    { x: 0, y: 0 },
    { x: 1, y: 0 },
    { x: 1, y: 1 },
    { x: 0, y: 1 },
    { x: 0.5, y: 0.5 }, // interior
  ];
  const hull = jarvisMarch(pts);
  assert.strictEqual(hull.length, 4);
});

test("jarvisMarch: triangle", () => {
  const pts: Point[] = [
    { x: 0, y: 0 },
    { x: 2, y: 0 },
    { x: 1, y: 2 },
    { x: 1, y: 0.5 }, // interior
  ];
  const hull = jarvisMarch(pts);
  assert.strictEqual(hull.length, 3);
});

test("jarvisMarch: collinear", () => {
  const pts: Point[] = [
    { x: 0, y: 0 },
    { x: 1, y: 0 },
    { x: 2, y: 0 },
  ];
  const hull = jarvisMarch(pts);
  // Collinear: endpoints only
  assert.ok(hull.length >= 2);
});

test("jarvisMarch: single point", () => {
  const pts: Point[] = [{ x: 1, y: 1 }];
  const hull = jarvisMarch(pts);
  assert.strictEqual(hull.length, 1);
});

test("jarvisMarch: two points", () => {
  const pts: Point[] = [
    { x: 0, y: 0 },
    { x: 1, y: 1 },
  ];
  const hull = jarvisMarch(pts);
  assert.strictEqual(hull.length, 2);
});

test("jarvisMarch: many interior points", () => {
  const pts: Point[] = [
    { x: 0, y: 0 },
    { x: 10, y: 0 },
    { x: 10, y: 10 },
    { x: 0, y: 10 },
    { x: 3, y: 3 },
    { x: 5, y: 5 },
    { x: 7, y: 2 },
    { x: 2, y: 8 },
  ];
  const hull = jarvisMarch(pts);
  assert.strictEqual(hull.length, 4);
  // All hull points should be corners
  const corners = new Set(["0,0", "10,0", "10,10", "0,10"]);
  for (const p of hull) {
    assert.ok(corners.has(`${p.x},${p.y}`));
  }
});
