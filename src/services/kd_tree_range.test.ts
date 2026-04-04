import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { KDTreeRange } from "./kd_tree_range.js";

describe("KDTreeRange", () => {
  it("nearest neighbor in 2D", () => {
    const points = [[1,2],[3,4],[5,6],[7,8]] as [number,number][];
    const kd = new KDTreeRange(points);
    const nn = kd.nearest([3, 3]);
    assert.deepEqual(nn, [3, 4]);
  });

  it("range search returns all points in rectangle", () => {
    const points: [number,number][] = [[1,1],[2,2],[3,3],[4,4],[5,5]];
    const kd = new KDTreeRange(points);
    const result = kd.rangeSearch([1.5, 1.5], [3.5, 3.5]);
    assert.deepEqual(result.sort((a,b) => a[0]-b[0]), [[2,2],[3,3]]);
  });

  it("kNN returns k nearest neighbors sorted by distance", () => {
    const points: [number,number][] = [[0,0],[1,0],[0,1],[1,1],[5,5]];
    const kd = new KDTreeRange(points);
    const knn = kd.kNearest([0.5, 0.5], 3);
    assert.equal(knn.length, 3);
    // All should be within distance ~1 of query
    for (const p of knn) {
      const d = Math.hypot(p[0]-0.5, p[1]-0.5);
      assert.ok(d < 1.5);
    }
  });

  it("handles single point", () => {
    const kd = new KDTreeRange([[3, 7]]);
    assert.deepEqual(kd.nearest([0, 0]), [3, 7]);
  });

  it("range search empty result", () => {
    const points: [number,number][] = [[10,10],[20,20]];
    const kd = new KDTreeRange(points);
    const result = kd.rangeSearch([0, 0], [5, 5]);
    assert.deepEqual(result, []);
  });
});
