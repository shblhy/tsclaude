import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { segmentsIntersect, segmentIntersectionPoint } from './segment_intersection.js';

test('segmentsIntersect: crossing segments', () => {
  // (0,0)-(4,4) crosses (0,4)-(4,0)
  assert.strictEqual(
    segmentsIntersect({ x: 0, y: 0 }, { x: 4, y: 4 }, { x: 0, y: 4 }, { x: 4, y: 0 }),
    true
  );
});

test('segmentsIntersect: parallel segments', () => {
  assert.strictEqual(
    segmentsIntersect({ x: 0, y: 0 }, { x: 4, y: 0 }, { x: 0, y: 1 }, { x: 4, y: 1 }),
    false
  );
});

test('segmentsIntersect: T-intersection', () => {
  // (0,1)-(4,1) and (2,0)-(2,2)
  assert.strictEqual(
    segmentsIntersect({ x: 0, y: 1 }, { x: 4, y: 1 }, { x: 2, y: 0 }, { x: 2, y: 2 }),
    true
  );
});

test('segmentsIntersect: non-crossing near-parallel', () => {
  assert.strictEqual(
    segmentsIntersect({ x: 0, y: 0 }, { x: 2, y: 0 }, { x: 3, y: 0 }, { x: 5, y: 0 }),
    false
  );
});

test('segmentIntersectionPoint: crossing at (2,2)', () => {
  const pt = segmentIntersectionPoint(
    { x: 0, y: 0 }, { x: 4, y: 4 },
    { x: 0, y: 4 }, { x: 4, y: 0 }
  );
  assert.ok(pt !== null);
  assert.ok(Math.abs(pt!.x - 2) < 1e-9);
  assert.ok(Math.abs(pt!.y - 2) < 1e-9);
});

test('segmentIntersectionPoint: non-intersecting returns null', () => {
  const pt = segmentIntersectionPoint(
    { x: 0, y: 0 }, { x: 1, y: 0 },
    { x: 2, y: 0 }, { x: 3, y: 0 }
  );
  assert.strictEqual(pt, null);
});
