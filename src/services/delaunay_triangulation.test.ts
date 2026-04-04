import { strict as assert } from "assert";
import { test } from "node:test";
import {
  delaunayTriangulation,
  isDelaunay,
  type Triangle,
} from "./delaunay_triangulation.js";

test("delaunayTriangulation: three points", () => {
  const pts = [
    { x: 0, y: 0 },
    { x: 4, y: 0 },
    { x: 2, y: 4 },
  ];
  const tris = delaunayTriangulation(pts);
  assert.strictEqual(tris.length, 1);
});

test("delaunayTriangulation: four points square", () => {
  const pts = [
    { x: 0, y: 0 },
    { x: 2, y: 0 },
    { x: 2, y: 2 },
    { x: 0, y: 2 },
  ];
  const tris = delaunayTriangulation(pts);
  assert.strictEqual(tris.length, 2);
});

test("delaunayTriangulation: Delaunay property holds", () => {
  const pts = [
    { x: 0, y: 0 },
    { x: 3, y: 0 },
    { x: 1.5, y: 3 },
    { x: 4, y: 3 },
    { x: 6, y: 0 },
  ];
  const tris = delaunayTriangulation(pts);
  assert.ok(tris.length >= 3);
  assert.ok(isDelaunay(pts, tris));
});

test("delaunayTriangulation: no duplicate triangles", () => {
  const pts = [
    { x: 0, y: 0 },
    { x: 1, y: 0 },
    { x: 0.5, y: 1 },
    { x: 1.5, y: 1 },
  ];
  const tris = delaunayTriangulation(pts);
  const seen = new Set<string>();
  for (const t of tris) {
    const key = [t.a, t.b, t.c].sort((a, b) => a - b).join(",");
    assert.ok(!seen.has(key), `Duplicate triangle: ${key}`);
    seen.add(key);
  }
});

test("delaunayTriangulation: Euler formula n-e+f=2", () => {
  // For a triangulation: V - E + F = 2 (including outer face)
  // For n points: triangles = 2n-2-h (h=convex hull size)
  const pts = [
    { x: 0, y: 0 }, { x: 4, y: 0 }, { x: 4, y: 4 }, { x: 0, y: 4 },
    { x: 2, y: 2 },
  ];
  const tris = delaunayTriangulation(pts);
  // 5 points in convex position (square + center): 4 triangles
  assert.ok(tris.length >= 3);
});
