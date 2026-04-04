import { strict as assert } from "assert";
import { test } from "node:test";
import { DisjointSetRollback } from "./disjoint_set_rollback.js";

test("DisjointSetRollback - basic union find", () => {
  const dsu = new DisjointSetRollback(5);
  dsu.union(0, 1);
  dsu.union(1, 2);
  assert.strictEqual(dsu.find(0), dsu.find(2));
  assert.notStrictEqual(dsu.find(0), dsu.find(3));
});

test("DisjointSetRollback - rollback restores state", () => {
  const dsu = new DisjointSetRollback(5);
  dsu.union(0, 1);
  const snapshot = dsu.save();
  dsu.union(1, 2);
  dsu.union(3, 4);
  assert.strictEqual(dsu.find(0), dsu.find(2));
  dsu.rollback(snapshot);
  assert.notStrictEqual(dsu.find(0), dsu.find(2));
  assert.notStrictEqual(dsu.find(3), dsu.find(4));
});

test("DisjointSetRollback - multiple snapshots", () => {
  const dsu = new DisjointSetRollback(6);
  const s0 = dsu.save();
  dsu.union(0, 1);
  const s1 = dsu.save();
  dsu.union(2, 3);
  dsu.union(4, 5);
  assert.strictEqual(dsu.find(4), dsu.find(5));
  dsu.rollback(s1);
  assert.notStrictEqual(dsu.find(4), dsu.find(5));
  assert.strictEqual(dsu.find(0), dsu.find(1));
  dsu.rollback(s0);
  assert.notStrictEqual(dsu.find(0), dsu.find(1));
});

test("DisjointSetRollback - same component check", () => {
  const dsu = new DisjointSetRollback(4);
  dsu.union(0, 1); dsu.union(2, 3);
  assert.strictEqual(dsu.connected(0, 1), true);
  assert.strictEqual(dsu.connected(0, 2), false);
});

test("DisjointSetRollback - component count", () => {
  const dsu = new DisjointSetRollback(5);
  assert.strictEqual(dsu.components(), 5);
  dsu.union(0,1); dsu.union(2,3);
  assert.strictEqual(dsu.components(), 3);
});
