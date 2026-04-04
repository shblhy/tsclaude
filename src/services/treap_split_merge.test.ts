import { test } from "node:test";
import assert from "node:assert/strict";
import { TreapSplitMerge } from "./treap_split_merge.js";

test("insert and inorder", () => {
  const t = new TreapSplitMerge();
  [5, 3, 7, 1, 4].forEach(v => t.insert(v));
  const result = t.inorder();
  assert.deepStrictEqual(result, [1, 3, 4, 5, 7]);
});

test("contains check", () => {
  const t = new TreapSplitMerge();
  [10, 20, 30].forEach(v => t.insert(v));
  assert.ok(t.contains(10));
  assert.ok(t.contains(20));
  assert.ok(!t.contains(15));
});

test("delete node", () => {
  const t = new TreapSplitMerge();
  [1, 2, 3, 4, 5].forEach(v => t.insert(v));
  t.delete(3);
  assert.deepStrictEqual(t.inorder(), [1, 2, 4, 5]);
  assert.ok(!t.contains(3));
});

test("split by key", () => {
  const t = new TreapSplitMerge();
  [1, 2, 3, 4, 5, 6, 7, 8].forEach(v => t.insert(v));
  const [left, right] = t.split(4);
  assert.deepStrictEqual(left.inorder(), [1, 2, 3, 4]);
  assert.deepStrictEqual(right.inorder(), [5, 6, 7, 8]);
});

test("merge two treaps", () => {
  const t1 = new TreapSplitMerge();
  const t2 = new TreapSplitMerge();
  [1, 3, 5].forEach(v => t1.insert(v));
  [2, 4, 6].forEach(v => t2.insert(v));
  const merged = TreapSplitMerge.merge(t1, t2);
  assert.deepStrictEqual(merged.inorder(), [1, 2, 3, 4, 5, 6]);
});
