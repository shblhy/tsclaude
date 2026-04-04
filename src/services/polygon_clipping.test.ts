import { strict as assert } from "assert";
import { test } from "node:test";
import {
  sutherlandHodgman,
  polygonArea,
  type Point,
} from "./polygon_clipping.js";

test("sutherlandHodgman: square clipped by square", () => {
  // Clip [0,2]x[0,2] by [1,3]x[1,3] -> [1,2]x[1,2]
  const subject: Point[] = [
    { x: 0, y: 0 }, { x: 2, y: 0 }, { x: 2, y: 2 }, { x: 0, y: 2 },
  ];
  const clip: Point[] = [
    { x: 1, y: 1 }, { x: 3, y: 1 }, { x: 3, y: 3 }, { x: 1, y: 3 },
  ];
  const result = sutherlandHodgman(subject, clip);
  assert.ok(result.length >= 4);
  const area = polygonArea(result);
  assert.ok(Math.abs(area - 1) < 1e-9, `Expected area 1, got ${area}`);
});

test("sutherlandHodgman: polygon inside clip window", () => {
  const subject: Point[] = [
    { x: 1, y: 1 }, { x: 2, y: 1 }, { x: 2, y: 2 }, { x: 1, y: 2 },
  ];
  const clip: Point[] = [
    { x: 0, y: 0 }, { x: 4, y: 0 }, { x: 4, y: 4 }, { x: 0, y: 4 },
  ];
  const result = sutherlandHodgman(subject, clip);
  // Completely inside: unchanged
  assert.strictEqual(result.length, 4);
  const area = polygonArea(result);
  assert.ok(Math.abs(area - 1) < 1e-9);
});

test("sutherlandHodgman: polygon outside clip window", () => {
  const subject: Point[] = [
    { x: 5, y: 5 }, { x: 6, y: 5 }, { x: 6, y: 6 }, { x: 5, y: 6 },
  ];
  const clip: Point[] = [
    { x: 0, y: 0 }, { x: 4, y: 0 }, { x: 4, y: 4 }, { x: 0, y: 4 },
  ];
  const result = sutherlandHodgman(subject, clip);
  assert.strictEqual(result.length, 0);
});

test("sutherlandHodgman: triangle clipped", () => {
  const triangle: Point[] = [
    { x: -1, y: 0 }, { x: 2, y: 3 }, { x: 5, y: 0 },
  ];
  const clip: Point[] = [
    { x: 0, y: 0 }, { x: 4, y: 0 }, { x: 4, y: 4 }, { x: 0, y: 4 },
  ];
  const result = sutherlandHodgman(triangle, clip);
  assert.ok(result.length >= 3);
  const area = polygonArea(result);
  assert.ok(area > 0);
});

test("polygonArea: unit square", () => {
  const sq: Point[] = [
    { x: 0, y: 0 }, { x: 1, y: 0 }, { x: 1, y: 1 }, { x: 0, y: 1 },
  ];
  assert.ok(Math.abs(polygonArea(sq) - 1) < 1e-9);
});
