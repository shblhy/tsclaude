import { strict as assert } from "assert";
import { test } from "node:test";
import {
  maxIndependentSet,
  minVertexCover,
  treeDiameter,
  maxPathSum,
  buildTree,
} from "./tree_dp.js";

test("maxIndependentSet: path 1-2-3", () => {
  // Path: 1-2-3, max independent set = {1,3} = size 2
  const tree = buildTree(3, [[0, 1], [1, 2]]);
  const result = maxIndependentSet(tree, 3);
  assert.strictEqual(result, 2);
});

test("maxIndependentSet: star graph", () => {
  // Star: center=0, leaves=1,2,3,4
  const tree = buildTree(5, [[0, 1], [0, 2], [0, 3], [0, 4]]);
  const result = maxIndependentSet(tree, 5);
  assert.strictEqual(result, 4); // all leaves
});

test("minVertexCover: path 1-2-3", () => {
  const tree = buildTree(3, [[0, 1], [1, 2]]);
  const result = minVertexCover(tree, 3);
  assert.strictEqual(result, 1); // just vertex 1
});

test("treeDiameter: path of 5", () => {
  const tree = buildTree(5, [[0, 1], [1, 2], [2, 3], [3, 4]]);
  const diam = treeDiameter(tree, 5);
  assert.strictEqual(diam, 4); // 4 edges
});

test("treeDiameter: star", () => {
  const tree = buildTree(5, [[0, 1], [0, 2], [0, 3], [0, 4]]);
  const diam = treeDiameter(tree, 5);
  assert.strictEqual(diam, 2); // any two leaves through center
});

test("maxPathSum: simple tree", () => {
  // Tree with weights: 0=1, 1=2, 2=3, 3=4
  // Edges: 0-1, 1-2, 1-3
  const weights = [1, 2, 3, 4];
  const tree = buildTree(4, [[0, 1], [1, 2], [1, 3]]);
  const result = maxPathSum(tree, 4, weights);
  assert.strictEqual(result, 9); // path 2-1-3: 3+2+4=9
});

test("maxIndependentSet: single node", () => {
  const tree = buildTree(1, []);
  const result = maxIndependentSet(tree, 1);
  assert.strictEqual(result, 1);
});
