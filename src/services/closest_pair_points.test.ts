import { strict as assert } from "assert";
import { test } from "node:test";
import { closestPair, closestPairDist, type Point } from "./closest_pair_points.js";

test("closestPair: basic pair", () => {
  const pts: Point[] = [
    { x: 0, y: 0 },
    { x: 3, y: 4 },
    { x: 1, y: 1 },
    { x: 10, y: 10 },
  ];
  const { dist } = closestPair(pts);
  assert.ok(Math.abs(dist - Math.sqrt(2)) < 1e-9);
});

test("closestPair: two points", () => {
  const pts: Point[] = [
    { x: 0, y: 0 },
    { x: 3, y: 4 },
  ];
  const { dist } = closestPair(pts);
  assert.ok(Math.abs(dist - 5) < 1e-9);
});

test("closestPair: identical points", () => {
  const pts: Point[] = [
    { x: 1, y: 1 },
    { x: 1, y: 1 },
    { x: 5, y: 5 },
  ];
  const { dist } = closestPair(pts);
  assert.strictEqual(dist, 0);
});

test("closestPairDist: large dataset", () => {
  const pts: Point[] = [];
  for (let i = 0; i < 100; i++) {
    pts.push({ x: i * 10, y: 0 });
  }
  pts.push({ x: 5, y: 0.1 }); // close to x=0 and x=10
  const d = closestPairDist(pts);
  assert.ok(d < 10); // must be less than 10
});

test("closestPair: horizontal line", () => {
  const pts: Point[] = [
    { x: 0, y: 0 },
    { x: 5, y: 0 },
    { x: 3, y: 0 },
    { x: 10, y: 0 },
  ];
  const { dist } = closestPair(pts);
  assert.ok(Math.abs(dist - 2) < 1e-9);
});

test("closestPair: grid", () => {
  const pts: Point[] = [];
  for (let i = 0; i < 4; i++) {
    for (let j = 0; j < 4; j++) {
      pts.push({ x: i, y: j });
    }
  }
  const { dist } = closestPair(pts);
  assert.ok(Math.abs(dist - 1) < 1e-9);
});
