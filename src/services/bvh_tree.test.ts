import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { BVHTree, AABB, BVHObject } from "./bvh_tree.js";

const box = (minX: number, minY: number, maxX: number, maxY: number): AABB => ({
  min: { x: minX, y: minY },
  max: { x: maxX, y: maxY },
});

describe("BVHTree", () => {
  it("builds and queries overlaps", () => {
    const objects: BVHObject[] = [
      { id: 0, aabb: box(0, 0, 2, 2) },
      { id: 1, aabb: box(5, 5, 7, 7) },
      { id: 2, aabb: box(1, 1, 3, 3) },
    ];
    const bvh = new BVHTree(objects);
    const hits = bvh.query(box(0.5, 0.5, 1.5, 1.5));
    const ids = hits.map((h) => h.id).sort();
    assert.deepEqual(ids, [0, 2]);
  });

  it("returns empty for non-overlapping query", () => {
    const objects: BVHObject[] = [
      { id: 0, aabb: box(0, 0, 1, 1) },
      { id: 1, aabb: box(2, 2, 3, 3) },
    ];
    const bvh = new BVHTree(objects);
    assert.deepEqual(bvh.query(box(10, 10, 11, 11)), []);
  });

  it("finds all overlapping for large query", () => {
    const objects: BVHObject[] = Array.from({ length: 10 }, (_, i) => ({
      id: i,
      aabb: box(i, i, i + 1, i + 1),
    }));
    const bvh = new BVHTree(objects);
    const hits = bvh.query(box(-10, -10, 20, 20));
    assert.equal(hits.length, 10);
  });

  it("handles single object", () => {
    const bvh = new BVHTree([{ id: 42, aabb: box(0, 0, 5, 5) }]);
    const hits = bvh.query(box(1, 1, 2, 2));
    assert.equal(hits.length, 1);
    assert.equal(hits[0].id, 42);
  });
});
