import { test } from "node:test";
import assert from "node:assert/strict";
import { FenwickTree2D } from "./fenwick_tree_2d.js";

test("point update and prefix sum query", () => {
  const ft = new FenwickTree2D(4, 4);
  ft.update(1, 1, 3);
  ft.update(2, 2, 5);
  ft.update(3, 3, 2);
  assert.equal(ft.query(1, 1), 3);
  assert.equal(ft.query(2, 2), 8);
  assert.equal(ft.query(3, 3), 10);
});

test("range sum query", () => {
  const ft = new FenwickTree2D(5, 5);
  ft.update(2, 2, 10);
  ft.update(3, 3, 5);
  // sum in [2..3, 2..3]
  const sum = ft.rangeQuery(2, 2, 3, 3);
  assert.equal(sum, 15);
});

test("multiple updates same cell", () => {
  const ft = new FenwickTree2D(3, 3);
  ft.update(1, 1, 5);
  ft.update(1, 1, 3);
  assert.equal(ft.query(1, 1), 8);
});
