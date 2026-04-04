import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { BallTree } from "./ball_tree.js";

describe("BallTree", () => {
  it("finds nearest neighbor in 2D", () => {
    const points = [[1, 2], [3, 4], [5, 6], [7, 8], [9, 10]];
    const tree = new BallTree(points);
    const result = tree.nearestNeighbor([3.1, 3.9]);
    assert.deepEqual(result, [3, 4]);
  });

  it("finds k nearest neighbors", () => {
    const points = [[0, 0], [1, 1], [2, 2], [10, 10], [11, 11]];
    const tree = new BallTree(points);
    const results = tree.kNearestNeighbors([0.5, 0.5], 2);
    assert.equal(results.length, 2);
    // Should find [0,0] and [1,1] as closest
    assert.ok(results.some(p => p[0] === 0 && p[1] === 0));
    assert.ok(results.some(p => p[0] === 1 && p[1] === 1));
  });

  it("finds points within radius", () => {
    const points = [[0, 0], [1, 0], [2, 0], [5, 0], [10, 0]];
    const tree = new BallTree(points);
    const results = tree.rangeSearch([0, 0], 2.5);
    assert.equal(results.length, 3);
  });

  it("handles single point", () => {
    const tree = new BallTree([[3, 4]]);
    const result = tree.nearestNeighbor([0, 0]);
    assert.deepEqual(result, [3, 4]);
  });

  it("works in higher dimensions", () => {
    const points = [[1,2,3], [4,5,6], [7,8,9]];
    const tree = new BallTree(points);
    const result = tree.nearestNeighbor([4, 5, 5.9]);
    assert.deepEqual(result, [4, 5, 6]);
  });
});
