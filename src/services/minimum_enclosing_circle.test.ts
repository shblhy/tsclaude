import { strict as assert } from "assert";
import { test } from "node:test";
import { welzlMinCircle, minEnclosingCircle, type Circle } from "./minimum_enclosing_circle.js";

test("minEnclosingCircle of single point", () => {
  const circle = minEnclosingCircle([{ x: 3, y: 4 }]);
  assert.ok(Math.abs(circle.cx - 3) < 1e-9);
  assert.ok(Math.abs(circle.cy - 4) < 1e-9);
  assert.ok(Math.abs(circle.r) < 1e-9);
});

test("minEnclosingCircle of two points", () => {
  const circle = minEnclosingCircle([{ x: 0, y: 0 }, { x: 4, y: 0 }]);
  assert.ok(Math.abs(circle.cx - 2) < 1e-9);
  assert.ok(Math.abs(circle.cy) < 1e-9);
  assert.ok(Math.abs(circle.r - 2) < 1e-9);
});

test("minEnclosingCircle of equilateral triangle", () => {
  // Equilateral triangle with circumradius 1
  const pts = [
    { x: 1, y: 0 },
    { x: -0.5, y: Math.sqrt(3) / 2 },
    { x: -0.5, y: -Math.sqrt(3) / 2 },
  ];
  const circle = minEnclosingCircle(pts);
  // Center should be near origin
  assert.ok(Math.abs(circle.cx) < 1e-9);
  assert.ok(Math.abs(circle.cy) < 1e-9);
  assert.ok(Math.abs(circle.r - 1) < 1e-9);
});

test("minEnclosingCircle of collinear points", () => {
  const pts = [{ x: 0, y: 0 }, { x: 2, y: 0 }, { x: 4, y: 0 }, { x: 1, y: 0 }];
  const circle = minEnclosingCircle(pts);
  // Should be circle with diameter [0,0]-[4,0]
  assert.ok(Math.abs(circle.cx - 2) < 1e-9);
  assert.ok(Math.abs(circle.cy) < 1e-9);
  assert.ok(Math.abs(circle.r - 2) < 1e-9);
});

test("minEnclosingCircle all points inside", () => {
  const pts = [
    { x: 0, y: 0 },
    { x: 1, y: 0 },
    { x: 0, y: 1 },
    { x: 0.5, y: 0.5 },
  ];
  const circle = minEnclosingCircle(pts);
  // All points should be inside or on the circle
  for (const p of pts) {
    const dist = Math.sqrt((p.x - circle.cx) ** 2 + (p.y - circle.cy) ** 2);
    assert.ok(dist <= circle.r + 1e-9);
  }
});

test("welzlMinCircle matches minEnclosingCircle", () => {
  const pts = [
    { x: 1, y: 2 },
    { x: -1, y: 3 },
    { x: 2, y: -1 },
    { x: 0, y: 0 },
  ];
  const c1 = minEnclosingCircle(pts);
  const c2 = welzlMinCircle(pts);
  assert.ok(Math.abs(c1.r - c2.r) < 1e-6);
});
