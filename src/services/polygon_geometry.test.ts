import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { polygonArea, polygonPerimeter, polygonCentroid, isConvex } from './polygon_geometry.js';

test('polygonArea: unit square', () => {
  const pts = [{ x: 0, y: 0 }, { x: 1, y: 0 }, { x: 1, y: 1 }, { x: 0, y: 1 }];
  assert.strictEqual(polygonArea(pts), 1);
});

test('polygonArea: right triangle', () => {
  const pts = [{ x: 0, y: 0 }, { x: 3, y: 0 }, { x: 0, y: 4 }];
  assert.strictEqual(polygonArea(pts), 6);
});

test('polygonArea: clockwise polygon returns positive area', () => {
  const pts = [{ x: 0, y: 0 }, { x: 0, y: 1 }, { x: 1, y: 1 }, { x: 1, y: 0 }];
  assert.strictEqual(polygonArea(pts), 1);
});

test('polygonPerimeter: unit square', () => {
  const pts = [{ x: 0, y: 0 }, { x: 1, y: 0 }, { x: 1, y: 1 }, { x: 0, y: 1 }];
  assert.ok(Math.abs(polygonPerimeter(pts) - 4) < 1e-9);
});

test('polygonCentroid: unit square', () => {
  const pts = [{ x: 0, y: 0 }, { x: 2, y: 0 }, { x: 2, y: 2 }, { x: 0, y: 2 }];
  const c = polygonCentroid(pts);
  assert.ok(Math.abs(c.x - 1) < 1e-9);
  assert.ok(Math.abs(c.y - 1) < 1e-9);
});

test('isConvex: square is convex', () => {
  const pts = [{ x: 0, y: 0 }, { x: 1, y: 0 }, { x: 1, y: 1 }, { x: 0, y: 1 }];
  assert.strictEqual(isConvex(pts), true);
});

test('isConvex: L-shape is not convex', () => {
  const pts = [
    { x: 0, y: 0 }, { x: 2, y: 0 }, { x: 2, y: 1 },
    { x: 1, y: 1 }, { x: 1, y: 2 }, { x: 0, y: 2 }
  ];
  assert.strictEqual(isConvex(pts), false);
});
