import { test } from "node:test";
import assert from "node:assert/strict";
import { SqrtDecomposition } from "./square_root_decomposition.js";

test("range sum query", () => {
  const arr = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
  const sqd = new SqrtDecomposition(arr);
  assert.strictEqual(sqd.query(0, 9), 55);
  assert.strictEqual(sqd.query(0, 4), 15);
  assert.strictEqual(sqd.query(3, 7), 30);
});

test("point update then query", () => {
  const arr = [1, 2, 3, 4, 5];
  const sqd = new SqrtDecomposition(arr);
  sqd.update(2, 10); // arr[2] = 10
  assert.strictEqual(sqd.query(0, 4), 22); // 1+2+10+4+5
  assert.strictEqual(sqd.query(1, 3), 16); // 2+10+4
});

test("single element range", () => {
  const arr = [5, 3, 8];
  const sqd = new SqrtDecomposition(arr);
  assert.strictEqual(sqd.query(1, 1), 3);
});

test("range min query", () => {
  const arr = [3, 1, 4, 1, 5, 9, 2, 6];
  const sqd = new SqrtDecomposition(arr, "min");
  assert.strictEqual(sqd.query(0, 7), 1);
  assert.strictEqual(sqd.query(4, 7), 2);
});

test("range max query", () => {
  const arr = [3, 1, 4, 1, 5, 9, 2, 6];
  const sqd = new SqrtDecomposition(arr, "max");
  assert.strictEqual(sqd.query(0, 5), 9);
  assert.strictEqual(sqd.query(0, 2), 4);
});
