import { test } from "node:test";
import assert from "node:assert/strict";
import { PersistentSegTree } from "./persistence_segment_tree.js";

test("query initial version", () => {
  const pst = new PersistentSegTree([1, 2, 3, 4, 5]);
  assert.strictEqual(pst.query(0, 0, 4), 15);
  assert.strictEqual(pst.query(0, 0, 2), 6);
});

test("update creates new version", () => {
  const pst = new PersistentSegTree([1, 2, 3, 4, 5]);
  const v1 = pst.update(0, 2, 10); // arr[2] = 10
  assert.strictEqual(pst.query(v1, 0, 4), 22); // 1+2+10+4+5
  assert.strictEqual(pst.query(0, 0, 4), 15);  // original unchanged
});

test("multiple versions preserved", () => {
  const pst = new PersistentSegTree([1, 2, 3, 4, 5]);
  const v1 = pst.update(0, 0, 10);
  const v2 = pst.update(v1, 4, 20);
  assert.strictEqual(pst.query(0, 0, 4), 15);
  assert.strictEqual(pst.query(v1, 0, 4), 24); // 10+2+3+4+5
  assert.strictEqual(pst.query(v2, 0, 4), 39); // 10+2+3+4+20
});

test("single element", () => {
  const pst = new PersistentSegTree([42]);
  assert.strictEqual(pst.query(0, 0, 0), 42);
  const v1 = pst.update(0, 0, 100);
  assert.strictEqual(pst.query(v1, 0, 0), 100);
});
