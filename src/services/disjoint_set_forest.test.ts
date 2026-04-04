import { test } from "node:test";
import assert from "node:assert/strict";
import { DisjointSetForest } from "./disjoint_set_forest.js";

test("basic union-find operations", () => {
  const dsf = new DisjointSetForest(5);
  assert.equal(dsf.find(0), dsf.find(0));
  dsf.union(0, 1);
  assert.equal(dsf.find(0), dsf.find(1));
  assert.notEqual(dsf.find(0), dsf.find(2));
});

test("transitive connectivity", () => {
  const dsf = new DisjointSetForest(6);
  dsf.union(0, 1);
  dsf.union(1, 2);
  dsf.union(3, 4);
  assert.equal(dsf.connected(0, 2), true);
  assert.equal(dsf.connected(0, 3), false);
  dsf.union(2, 3);
  assert.equal(dsf.connected(0, 4), true);
});

test("component count", () => {
  const dsf = new DisjointSetForest(4);
  assert.equal(dsf.componentCount(), 4);
  dsf.union(0, 1);
  assert.equal(dsf.componentCount(), 3);
  dsf.union(2, 3);
  assert.equal(dsf.componentCount(), 2);
  dsf.union(1, 2);
  assert.equal(dsf.componentCount(), 1);
});

test("rank-based union", () => {
  const dsf = new DisjointSetForest(3);
  dsf.union(0, 1);
  dsf.union(0, 2);
  assert.equal(dsf.connected(1, 2), true);
  assert.equal(dsf.size(dsf.find(0)), 3);
});
