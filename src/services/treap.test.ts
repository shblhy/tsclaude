import { strict as assert } from "assert";
import { test } from "node:test";
import { Treap } from "./treap.js";

test("Treap - insert and contains", () => {
  const t = new Treap<number>();
  t.insert(5);
  t.insert(3);
  t.insert(7);
  assert.strictEqual(t.contains(5), true);
  assert.strictEqual(t.contains(3), true);
  assert.strictEqual(t.contains(10), false);
});

test("Treap - delete", () => {
  const t = new Treap<number>();
  t.insert(5);
  t.insert(3);
  t.delete(5);
  assert.strictEqual(t.contains(5), false);
  assert.strictEqual(t.contains(3), true);
});

test("Treap - size", () => {
  const t = new Treap<number>();
  t.insert(1); t.insert(2); t.insert(3);
  assert.strictEqual(t.size(), 3);
  t.delete(2);
  assert.strictEqual(t.size(), 2);
});

test("Treap - inorder sorted", () => {
  const t = new Treap<number>();
  [5,1,3,7,2].forEach(x => t.insert(x));
  assert.deepStrictEqual(t.toArray(), [1,2,3,5,7]);
});

test("Treap - kth element", () => {
  const t = new Treap<number>();
  [5,1,3,7,2].forEach(x => t.insert(x));
  assert.strictEqual(t.kth(1), 1);
  assert.strictEqual(t.kth(3), 3);
  assert.strictEqual(t.kth(5), 7);
});
