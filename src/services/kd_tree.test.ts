import { strict as assert } from "assert";
import { test } from "node:test";
import { KDTree } from "./kd_tree.js";

test("KDTree - nearest neighbor 2D", () => {
  const pts = [[1,2],[3,4],[5,6],[7,8]] as [number,number][];
  const kd = new KDTree(pts);
  const nn = kd.nearestNeighbor([3,3]);
  assert.deepStrictEqual(nn, [3,4]);
});

test("KDTree - nearest to origin", () => {
  const pts = [[1,1],[2,2],[0.5,0.5],[3,3]] as [number,number][];
  const kd = new KDTree(pts);
  const nn = kd.nearestNeighbor([0,0]);
  assert.deepStrictEqual(nn, [0.5,0.5]);
});

test("KDTree - k nearest neighbors", () => {
  const pts = [[1,1],[2,2],[3,3],[4,4],[5,5]] as [number,number][];
  const kd = new KDTree(pts);
  const knn = kd.kNearestNeighbors([3,3], 2);
  assert.ok(knn.length === 2);
  assert.deepStrictEqual(knn[0], [3,3]);
});

test("KDTree - range search", () => {
  const pts = [[1,1],[2,2],[5,5],[6,6]] as [number,number][];
  const kd = new KDTree(pts);
  const res = kd.rangeSearch([0,0],[3,3]);
  assert.ok(res.length === 2);
});

test("KDTree - single point", () => {
  const kd = new KDTree([[42, 99]] as [number,number][]);
  assert.deepStrictEqual(kd.nearestNeighbor([0,0]), [42,99]);
});
