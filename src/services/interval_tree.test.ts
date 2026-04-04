import { strict as assert } from "assert";
import { test } from "node:test";
import { IntervalTree } from "./interval_tree.js";

test("IntervalTree - basic overlap query", () => {
  const t = new IntervalTree();
  t.insert(1, 5);
  t.insert(6, 10);
  t.insert(3, 8);
  const res = t.query(4, 6);
  assert.ok(res.length >= 2);
});

test("IntervalTree - no overlap", () => {
  const t = new IntervalTree();
  t.insert(1, 3);
  t.insert(7, 10);
  assert.deepStrictEqual(t.query(4, 5), []);
});

test("IntervalTree - contains point", () => {
  const t = new IntervalTree();
  t.insert(1, 10);
  t.insert(5, 15);
  const res = t.queryPoint(7);
  assert.ok(res.length === 2);
});

test("IntervalTree - adjacent intervals", () => {
  const t = new IntervalTree();
  t.insert(1, 5);
  t.insert(5, 10);
  const res = t.queryPoint(5);
  assert.ok(res.length === 2);
});

test("IntervalTree - all overlapping", () => {
  const t = new IntervalTree();
  [1,2,3,4,5].forEach(i => t.insert(i, i+10));
  assert.ok(t.query(6, 8).length === 5);
});
