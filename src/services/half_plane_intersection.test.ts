import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { halfPlaneIntersection, HalfPlane } from './half_plane_intersection.js';

test('halfPlaneIntersection: four planes forming a square', () => {
  // x >= 0, x <= 4, y >= 0, y <= 4 -> square [0,4]x[0,4]
  const planes: HalfPlane[] = [
    { a: -1, b: 0, c: 0 },  // -x <= 0 -> x >= 0
    { a: 1, b: 0, c: -4 }, // x <= 4
    { a: 0, b: -1, c: 0 },  // -y <= 0 -> y >= 0
    { a: 0, b: 1, c: -4 }, // y <= 4
  ];
  const poly = halfPlaneIntersection(planes);
  assert.ok(poly !== null);
  assert.strictEqual(poly!.length, 4);
});

test('halfPlaneIntersection: infeasible intersection', () => {
  // Bounded region: x in [0,4], y in [0,4], plus x >= 5 -> empty
  const planes: HalfPlane[] = [
    { a: -1, b: 0, c: 0 },  // x >= 0
    { a: 1, b: 0, c: -4 }, // x <= 4
    { a: 0, b: -1, c: 0 },  // y >= 0
    { a: 0, b: 1, c: -4 }, // y <= 4
    { a: -1, b: 0, c: 5 }, // x >= 5 (contradicts x <= 4)
  ];
  const poly = halfPlaneIntersection(planes);
  assert.ok(poly === null || poly!.length === 0);
});

test('halfPlaneIntersection: triangle from three planes', () => {
  // x >= 0, y >= 0, x + y <= 2
  const planes: HalfPlane[] = [
    { a: -1, b: 0, c: 0 },  // x >= 0
    { a: 0, b: -1, c: 0 },  // y >= 0
    { a: 1, b: 1, c: -2 },  // x+y <= 2
  ];
  const poly = halfPlaneIntersection(planes);
  assert.ok(poly !== null);
  assert.strictEqual(poly!.length, 3);
});
