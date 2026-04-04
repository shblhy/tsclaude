import { test } from "node:test";
import assert from "node:assert/strict";
import { SplayForest } from "./splay_forest.js";

test("creates multiple independent trees", () => {
  const forest = new SplayForest();
  const t1 = forest.newTree();
  const t2 = forest.newTree();
  assert.notStrictEqual(t1, t2);
});

test("insert and search in separate trees", () => {
  const forest = new SplayForest();
  const t1 = forest.newTree();
  const t2 = forest.newTree();
  forest.insert(t1, 10);
  forest.insert(t1, 20);
  forest.insert(t2, 30);
  assert.ok(forest.search(t1, 10));
  assert.ok(forest.search(t1, 20));
  assert.ok(!forest.search(t1, 30));
  assert.ok(forest.search(t2, 30));
  assert.ok(!forest.search(t2, 10));
});

test("merge two trees", () => {
  const forest = new SplayForest();
  const t1 = forest.newTree();
  const t2 = forest.newTree();
  forest.insert(t1, 5);
  forest.insert(t2, 15);
  const merged = forest.merge(t1, t2);
  assert.ok(forest.search(merged, 5));
  assert.ok(forest.search(merged, 15));
});

test("inorder traversal", () => {
  const forest = new SplayForest();
  const t = forest.newTree();
  [3, 1, 4, 1, 5, 9, 2, 6].forEach(v => forest.insert(t, v));
  const result = forest.inorder(t);
  assert.ok(result.length > 0);
  for (let i = 1; i < result.length; i++) {
    assert.ok(result[i] >= result[i - 1]);
  }
});

test("size of tree", () => {
  const forest = new SplayForest();
  const t = forest.newTree();
  assert.strictEqual(forest.size(t), 0);
  forest.insert(t, 1);
  forest.insert(t, 2);
  forest.insert(t, 3);
  assert.strictEqual(forest.size(t), 3);
});
