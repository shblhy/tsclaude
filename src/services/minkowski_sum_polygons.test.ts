import { strict as assert } from "assert";
import { test } from "node:test";
import { minkowskiSum, minkowskiSumArea, type Point } from "./minkowski_sum_polygons.js";

test("minkowskiSum: two unit squares", () => {
  // Square [0,1]x[0,1] + Square [0,1]x[0,1] = [0,2]x[0,2] rectangle
  const sq1: Point[] = [
    { x: 0, y: 0 },
    { x: 1, y: 0 },
    { x: 1, y: 1 },
    { x: 0, y: 1 },
  ];
  const sq2: Point[] = [
    { x: 0, y: 0 },
    { x: 1, y: 0 },
    { x: 1, y: 1 },
    { x: 0, y: 1 },
  ];
  const result = minkowskiSum(sq1, sq2);
  assert.ok(result.length >= 4);
  // Check that (2,2) is in the sum
  const has22 = result.some((p) => Math.abs(p.x - 2) < 1e-9 && Math.abs(p.y - 2) < 1e-9);
  assert.ok(has22);
});

test("minkowskiSum: square + triangle", () => {
  const sq: Point[] = [
    { x: 0, y: 0 },
    { x: 1, y: 0 },
    { x: 1, y: 1 },
    { x: 0, y: 1 },
  ];
  const tri: Point[] = [
    { x: 0, y: 0 },
    { x: 2, y: 0 },
    { x: 1, y: 2 },
  ];
  const result = minkowskiSum(sq, tri);
  // Result should have 5 or 6 vertices
  assert.ok(result.length >= 5);
});

test("minkowskiSumArea: two unit squares area = 4", () => {
  const sq1: Point[] = [
    { x: 0, y: 0 }, { x: 1, y: 0 }, { x: 1, y: 1 }, { x: 0, y: 1 },
  ];
  const sq2: Point[] = [
    { x: 0, y: 0 }, { x: 1, y: 0 }, { x: 1, y: 1 }, { x: 0, y: 1 },
  ];
  const area = minkowskiSumArea(sq1, sq2);
  assert.ok(Math.abs(area - 4) < 1e-9, `Expected area 4, got ${area}`);
});

test("minkowskiSum: single point polygon", () => {
  const pt: Point[] = [{ x: 2, y: 3 }];
  const sq: Point[] = [
    { x: 0, y: 0 }, { x: 1, y: 0 }, { x: 1, y: 1 }, { x: 0, y: 1 },
  ];
  const result = minkowskiSum(pt, sq);
  // Translates sq by (2,3)
  assert.ok(result.some((p) => Math.abs(p.x - 2) < 1e-9 && Math.abs(p.y - 3) < 1e-9));
  assert.ok(result.some((p) => Math.abs(p.x - 3) < 1e-9 && Math.abs(p.y - 4) < 1e-9));
});
