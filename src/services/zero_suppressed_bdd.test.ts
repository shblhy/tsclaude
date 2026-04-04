import { test } from "node:test";
import assert from "node:assert/strict";
import { ZDD } from "./zero_suppressed_bdd.js";

test("empty set has count 0", () => {
  const zdd = new ZDD();
  assert.equal(zdd.count(zdd.empty()), 0);
});

test("unit set has count 1", () => {
  const zdd = new ZDD();
  assert.equal(zdd.count(zdd.unit()), 1);
});

test("single item family", () => {
  const zdd = new ZDD();
  const f = zdd.singleton(0);
  assert.equal(zdd.count(f), 1);
});

test("union of two singletons", () => {
  const zdd = new ZDD();
  const f = zdd.union(zdd.singleton(0), zdd.singleton(1));
  assert.equal(zdd.count(f), 2);
});

test("intersection", () => {
  const zdd = new ZDD();
  const f0 = zdd.singleton(0);
  const f1 = zdd.singleton(1);
  const u = zdd.union(f0, f1);
  const i = zdd.intersection(u, f0);
  assert.equal(zdd.count(i), 1);
});
