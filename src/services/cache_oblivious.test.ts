import { test } from "node:test";
import assert from "node:assert/strict";
import { CacheObliviousMatrix, transposeOblivious, matmulOblivious } from "./cache_oblivious.js";

test("CacheObliviousMatrix stores and retrieves values", () => {
  const m = new CacheObliviousMatrix(4, 4);
  m.set(0, 0, 1);
  m.set(1, 2, 5);
  assert.equal(m.get(0, 0), 1);
  assert.equal(m.get(1, 2), 5);
  assert.equal(m.get(2, 3), 0);
});

test("transposeOblivious correctness", () => {
  const m = new CacheObliviousMatrix(2, 3);
  m.set(0, 0, 1); m.set(0, 1, 2); m.set(0, 2, 3);
  m.set(1, 0, 4); m.set(1, 1, 5); m.set(1, 2, 6);
  const t = transposeOblivious(m);
  assert.equal(t.get(0, 1), 4);
  assert.equal(t.get(2, 0), 3);
});

test("matmulOblivious 2x2", () => {
  const a = new CacheObliviousMatrix(2, 2);
  const b = new CacheObliviousMatrix(2, 2);
  a.set(0, 0, 1); a.set(0, 1, 2); a.set(1, 0, 3); a.set(1, 1, 4);
  b.set(0, 0, 5); b.set(0, 1, 6); b.set(1, 0, 7); b.set(1, 1, 8);
  const c = matmulOblivious(a, b);
  assert.equal(c.get(0, 0), 19);
  assert.equal(c.get(1, 1), 50);
});
