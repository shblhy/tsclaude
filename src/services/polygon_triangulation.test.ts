import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { triangulatePolygon, triangleArea } from "./polygon_triangulation.js";

describe("PolygonTriangulation", () => {
  it("triangulates a square into 2 triangles", () => {
    const square = [[0,0],[1,0],[1,1],[0,1]];
    const tris = triangulatePolygon(square);
    assert.equal(tris.length, 2);
  });

  it("triangulates pentagon into 3 triangles", () => {
    const n = 5;
    const pts = Array.from({ length: n }, (_, i) => [
      Math.cos(2 * Math.PI * i / n),
      Math.sin(2 * Math.PI * i / n),
    ]);
    const tris = triangulatePolygon(pts);
    assert.equal(tris.length, n - 2);
  });

  it("area of triangulated square equals 1", () => {
    const square = [[0,0],[1,0],[1,1],[0,1]];
    const tris = triangulatePolygon(square);
    let area = 0;
    for (const [a, b, c] of tris) area += triangleArea(a, b, c);
    assert.ok(Math.abs(area - 1.0) < 1e-10);
  });

  it("triangulates L-shaped polygon (6 vertices)", () => {
    const lShape = [[0,0],[2,0],[2,1],[1,1],[1,2],[0,2]];
    const tris = triangulatePolygon(lShape);
    assert.equal(tris.length, 4); // 6 - 2 = 4
  });

  it("area preserved for L-shape", () => {
    const lShape = [[0,0],[2,0],[2,1],[1,1],[1,2],[0,2]];
    const tris = triangulatePolygon(lShape);
    let area = 0;
    for (const [a, b, c] of tris) area += triangleArea(a, b, c);
    assert.ok(Math.abs(area - 3.0) < 1e-10);
  });

  it("triangle is already a triangle", () => {
    const tri = [[0,0],[3,0],[0,4]];
    const tris = triangulatePolygon(tri);
    assert.equal(tris.length, 1);
    const [a, b, c] = tris[0];
    assert.ok(Math.abs(triangleArea(a, b, c) - 6) < 1e-10);
  });

  it("each triangle has 3 valid vertices", () => {
    const hex = Array.from({ length: 6 }, (_, i) => [
      Math.cos(2*Math.PI*i/6), Math.sin(2*Math.PI*i/6)
    ]);
    const tris = triangulatePolygon(hex);
    assert.equal(tris.length, 4);
    for (const t of tris) {
      assert.equal(t.length, 3);
      for (const v of t) assert.equal(v.length, 2);
    }
  });
});
