import { test } from "node:test";
import assert from "node:assert/strict";
import { WeightedUnionFind } from "./union_find_weighted.js";

test("ratio query between united nodes", () => {
  // a/b = 2, b/c = 3 => a/c = 6
  const uf = new WeightedUnionFind(3);
  uf.union(0, 1, 2);   // w[0]/w[1] = 2
  uf.union(1, 2, 3);   // w[1]/w[2] = 3
  const ratio = uf.query(0, 2);
  assert.ok(ratio !== null);
  assert.ok(Math.abs(ratio! - 6) < 1e-9);
});

test("unconnected nodes return null", () => {
  const uf = new WeightedUnionFind(4);
  uf.union(0, 1, 2);
  assert.equal(uf.query(0, 2), null);
});

test("same node ratio is 1", () => {
  const uf = new WeightedUnionFind(2);
  uf.union(0, 1, 5);
  assert.ok(Math.abs(uf.query(0, 0)! - 1) < 1e-9);
});
