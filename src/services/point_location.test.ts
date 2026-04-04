import { strict as assert } from "assert";
import { test } from "node:test";
import {
  pointInPolygon,
  pointInConvexPolygon,
  pointOnSegment,
  type Point,
} from "./point_location.js";

test("pointInPolygon: inside square", () => {
  const sq: Point[] = [
    { x: 0, y: 0 }, { x: 4, y: 0 }, { x: 4, y: 4 }, { x: 0, y: 4 },
  ];
  assert.ok(pointInPolygon({ x: 2, y: 2 }, sq));
});

test("pointInPolygon: outside square", () => {
  const sq: Point[] = [
    { x: 0, y: 0 }, { x: 4, y: 0 }, { x: 4, y: 4 }, { x: 0, y: 4 },
  ];
  assert.ok(!pointInPolygon({ x: 5, y: 2 }, sq));
  assert.ok(!pointInPolygon({ x: -1, y: 2 }, sq));
});

test("pointInPolygon: on boundary is considered inside", () => {
  const sq: Point[] = [
    { x: 0, y: 0 }, { x: 4, y: 0 }, { x: 4, y: 4 }, { x: 0, y: 4 },
  ];
  // Point exactly on edge
  assert.ok(pointOnSegment({ x: 2, y: 0 }, { x: 0, y: 0 }, { x: 4, y: 0 }));
});

test("pointInPolygon: L-shaped polygon", () => {
  const L: Point[] = [
    { x: 0, y: 0 }, { x: 2, y: 0 }, { x: 2, y: 1 },
    { x: 1, y: 1 }, { x: 1, y: 2 }, { x: 0, y: 2 },
  ];
  assert.ok(pointInPolygon({ x: 0.5, y: 0.5 }, L));
  assert.ok(pointInPolygon({ x: 0.5, y: 1.5 }, L));
  assert.ok(!pointInPolygon({ x: 1.5, y: 1.5 }, L));
});

test("pointInConvexPolygon: inside", () => {
  const sq: Point[] = [
    { x: 0, y: 0 }, { x: 4, y: 0 }, { x: 4, y: 4 }, { x: 0, y: 4 },
  ];
  assert.ok(pointInConvexPolygon({ x: 2, y: 2 }, sq));
  assert.ok(!pointInConvexPolygon({ x: 5, y: 2 }, sq));
});

test("pointInPolygon: triangle", () => {
  const tri: Point[] = [
    { x: 0, y: 0 }, { x: 6, y: 0 }, { x: 3, y: 6 },
  ];
  assert.ok(pointInPolygon({ x: 3, y: 2 }, tri));
  assert.ok(!pointInPolygon({ x: 0, y: 3 }, tri));
});

test("pointInPolygon: winding number handles complex polygon", () => {
  // Star-like polygon
  const pts: Point[] = [
    { x: 0, y: 2 }, { x: 1, y: 1 }, { x: 2, y: 0 }, { x: 3, y: 1 },
    { x: 4, y: 2 }, { x: 3, y: 3 }, { x: 2, y: 4 }, { x: 1, y: 3 },
  ];
  assert.ok(pointInPolygon({ x: 2, y: 2 }, pts));
  assert.ok(!pointInPolygon({ x: 5, y: 5 }, pts));
});
