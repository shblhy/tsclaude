import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { KDTree } from "./k_d_tree.js";

describe("KDTree", () => {
  it("builds tree from 2D points", () => {
    const points = [[2, 3], [5, 4], [9, 6], [4, 7], [8, 1], [7, 2]];
    const tree = new KDTree(points, 2);
    assert.ok(tree.root !== null);
  });

  it("finds nearest neighbor in 2D", () => {
    const points = [[2, 3], [5, 4], [9, 6], [4, 7], [8, 1], [7, 2]];
    const tree = new KDTree(points, 2);
    const nn = tree.nearestNeighbor([9, 2]);
    assert.deepEqual(nn, [8, 1]);
  });

  it("finds nearest neighbor for exact match", () => {
    const points = [[1, 1], [3, 3], [5, 5]];
    const tree = new KDTree(points, 2);
    const nn = tree.nearestNeighbor([3, 3]);
    assert.deepEqual(nn, [3, 3]);
  });

  it("finds points within radius", () => {
    const points = [[0, 0], [1, 0], [0, 1], [5, 5], [6, 6]];
    const tree = new KDTree(points, 2);
    const result = tree.rangeSearch([0, 0], 1.5);
    assert.equal(result.length, 3);
  });

  it("handles 1D case", () => {
    const points = [[3], [1], [7], [5], [2]];
    const tree = new KDTree(points, 1);
    const nn = tree.nearestNeighbor([4]);
    assert.deepEqual(nn, [3]);
  });

  it("handles single point", () => {
    const tree = new KDTree([[3, 4]], 2);
    const nn = tree.nearestNeighbor([0, 0]);
    assert.deepEqual(nn, [3, 4]);
  });

  it("handles 3D points", () => {
    const points = [[1, 2, 3], [4, 5, 6], [7, 8, 9]];
    const tree = new KDTree(points, 3);
    const nn = tree.nearestNeighbor([4, 5, 5]);
    assert.deepEqual(nn, [4, 5, 6]);
  });
});
