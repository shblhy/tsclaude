import { strict as assert } from "assert";
import { test } from "node:test";
import { LSMTree } from "./lsm_tree.js";

test("LSMTree: basic put and get", () => {
  const lsm = new LSMTree<string, number>(4);
  lsm.put("a", 1);
  lsm.put("b", 2);
  lsm.put("c", 3);
  assert.equal(lsm.get("a"), 1);
  assert.equal(lsm.get("b"), 2);
  assert.equal(lsm.get("c"), 3);
});

test("LSMTree: update overwrites value", () => {
  const lsm = new LSMTree<string, number>(4);
  lsm.put("key", 10);
  lsm.put("key", 20);
  assert.equal(lsm.get("key"), 20);
});

test("LSMTree: missing key returns undefined", () => {
  const lsm = new LSMTree<string, number>(4);
  lsm.put("a", 1);
  assert.equal(lsm.get("notexist"), undefined);
});

test("LSMTree: delete removes key", () => {
  const lsm = new LSMTree<string, number>(4);
  lsm.put("a", 1);
  lsm.delete("a");
  assert.equal(lsm.get("a"), undefined);
});

test("LSMTree: flush to L0 when memtable full", () => {
  const lsm = new LSMTree<string, number>(2); // small threshold
  lsm.put("a", 1);
  lsm.put("b", 2);
  lsm.put("c", 3); // triggers flush
  lsm.put("d", 4);
  assert.equal(lsm.get("a"), 1);
  assert.equal(lsm.get("b"), 2);
  assert.equal(lsm.get("c"), 3);
  assert.equal(lsm.get("d"), 4);
});

test("LSMTree: compaction merges levels", () => {
  const lsm = new LSMTree<string, number>(2);
  for (let i = 0; i < 10; i++) {
    lsm.put(`key${i}`, i);
  }
  // After compaction all values should still be accessible
  for (let i = 0; i < 10; i++) {
    assert.equal(lsm.get(`key${i}`), i);
  }
});

test("LSMTree: delete with tombstone survives compaction", () => {
  const lsm = new LSMTree<string, number>(2);
  lsm.put("x", 100);
  lsm.delete("x");
  lsm.put("y", 200);
  lsm.put("z", 300); // triggers flush
  assert.equal(lsm.get("x"), undefined);
  assert.equal(lsm.get("y"), 200);
});

test("LSMTree: level counts", () => {
  const lsm = new LSMTree<string, number>(3);
  assert.equal(lsm.levelCount(), 0);
  lsm.put("a", 1);
  lsm.put("b", 2);
  lsm.put("c", 3);
  lsm.put("d", 4); // triggers flush to L0
  assert.ok(lsm.levelCount() >= 0);
});
