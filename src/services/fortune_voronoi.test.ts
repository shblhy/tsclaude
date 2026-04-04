import { strict as assert } from "assert";
import { test } from "node:test";
import { fortuneVoronoi, nearestSite, type Point } from "./fortune_voronoi.js";

test("fortuneVoronoi: two points", () => {
  const sites: Point[] = [
    { x: 0, y: 0 },
    { x: 4, y: 0 },
  ];
  const result = fortuneVoronoi(sites);
  // Should produce at least one edge separating the two regions
  assert.ok(result.edges.length >= 1);
});

test("nearestSite: correct classification", () => {
  const sites: Point[] = [
    { x: 0, y: 0 },
    { x: 10, y: 0 },
    { x: 5, y: 5 },
  ];
  // Point (1, 0.5) should be nearest to site 0
  const idx = nearestSite(sites, { x: 1, y: 0.5 });
  assert.strictEqual(idx, 0);
  // Point (9, 0.5) should be nearest to site 1
  const idx2 = nearestSite(sites, { x: 9, y: 0.5 });
  assert.strictEqual(idx2, 1);
});

test("nearestSite: equidistant point", () => {
  const sites: Point[] = [
    { x: 0, y: 0 },
    { x: 4, y: 0 },
  ];
  // Point at x=2 is equidistant from both
  const idx = nearestSite(sites, { x: 2, y: 0 });
  assert.ok(idx === 0 || idx === 1); // either is correct
});

test("fortuneVoronoi: three points triangle", () => {
  const sites: Point[] = [
    { x: 0, y: 0 },
    { x: 4, y: 0 },
    { x: 2, y: 4 },
  ];
  const result = fortuneVoronoi(sites);
  assert.ok(result.edges.length >= 1);
  assert.ok(result.vertices.length >= 1); // circumcenter
});

test("fortuneVoronoi: single point", () => {
  const sites: Point[] = [{ x: 1, y: 1 }];
  const result = fortuneVoronoi(sites);
  assert.strictEqual(result.edges.length, 0);
});

test("fortuneVoronoi: collinear points", () => {
  const sites: Point[] = [
    { x: 0, y: 0 },
    { x: 2, y: 0 },
    { x: 4, y: 0 },
  ];
  const result = fortuneVoronoi(sites);
  // Collinear sites: degenerate Voronoi, may produce perpendicular bisectors
  assert.ok(result.edges.length >= 1);
});
