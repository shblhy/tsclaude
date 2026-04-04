import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { KdTree } from "./kd_tree.js";

describe("KdTree", () => {
  it("finds nearest neighbor in 2D", () => {
    const tree = new KdTree([[0, 0], [1, 1], [5, 5], [3, 3]]);
    const nn = tree.nearestNeighbor([1.1, 1.1]);
    assert.deepEqual(nn, [1, 1]);
  });

  it("finds nearest in 3D", () => {
    const tree = new KdTree([[0, 0, 0], [1, 0, 0], [0, 1, 0]]);
    const nn = tree.nearestNeighbor([0.9, 0.1, 0]);
    assert.deepEqual(nn, [1, 0, 0]);
  });

  it("handles single point", () => {
    const tree = new KdTree([[3, 4]]);
    assert.deepEqual(tree.nearestNeighbor([0, 0]), [3, 4]);
  });

  it("k nearest neighbors", () => {
    const tree = new KdTree([[0, 0], [1, 0], [2, 0], [10, 10]]);
    const knn = tree.kNearestNeighbors([0, 0], 2);
    assert.equal(knn.length, 2);
    assert.deepEqual(knn[0], [0, 0]);
    assert.deepEqual(knn[1], [1, 0]);
  });
});
