import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { pointInPolygon, pointOnSegment } from './point_in_polygon.js';

test('pointInPolygon: point inside square', () => {
  const poly = [{ x: 0, y: 0 }, { x: 4, y: 0 }, { x: 4, y: 4 }, { x: 0, y: 4 }];
  assert.strictEqual(pointInPolygon({ x: 2, y: 2 }, poly), 'inside');
});

test('pointInPolygon: point outside square', () => {
  const poly = [{ x: 0, y: 0 }, { x: 4, y: 0 }, { x: 4, y: 4 }, { x: 0, y: 4 }];
  assert.strictEqual(pointInPolygon({ x: 5, y: 2 }, poly), 'outside');
});

test('pointInPolygon: point on boundary', () => {
  const poly = [{ x: 0, y: 0 }, { x: 4, y: 0 }, { x: 4, y: 4 }, { x: 0, y: 4 }];
  assert.strictEqual(pointInPolygon({ x: 2, y: 0 }, poly), 'boundary');
});

test('pointInPolygon: point on vertex', () => {
  const poly = [{ x: 0, y: 0 }, { x: 4, y: 0 }, { x: 4, y: 4 }, { x: 0, y: 4 }];
  assert.strictEqual(pointInPolygon({ x: 0, y: 0 }, poly), 'boundary');
});

test('pointInPolygon: point inside triangle', () => {
  const poly = [{ x: 0, y: 0 }, { x: 6, y: 0 }, { x: 3, y: 6 }];
  assert.strictEqual(pointInPolygon({ x: 3, y: 2 }, poly), 'inside');
});

test('pointInPolygon: point outside triangle', () => {
  const poly = [{ x: 0, y: 0 }, { x: 6, y: 0 }, { x: 3, y: 6 }];
  assert.strictEqual(pointInPolygon({ x: 0, y: 5 }, poly), 'outside');
});

test('pointOnSegment: point on segment', () => {
  assert.strictEqual(pointOnSegment({ x: 2, y: 2 }, { x: 0, y: 0 }, { x: 4, y: 4 }), true);
});

test('pointOnSegment: point not on segment', () => {
  assert.strictEqual(pointOnSegment({ x: 5, y: 5 }, { x: 0, y: 0 }, { x: 4, y: 4 }), false);
});
