import { strict as assert } from "assert";
import { test } from "node:test";
import { SkipList } from "./skip_list.js";

test("SkipList - insert and search", () => {
  const sl = new SkipList<number>();
  sl.insert(3); sl.insert(1); sl.insert(5);
  assert.strictEqual(sl.search(3), true);
  assert.strictEqual(sl.search(1), true);
  assert.strictEqual(sl.search(9), false);
});

test("SkipList - delete", () => {
  const sl = new SkipList<number>();
  sl.insert(3); sl.insert(7);
  sl.delete(3);
  assert.strictEqual(sl.search(3), false);
  assert.strictEqual(sl.search(7), true);
});

test("SkipList - sorted order", () => {
  const sl = new SkipList<number>();
  [5,2,8,1,9].forEach(x => sl.insert(x));
  assert.deepStrictEqual(sl.toArray(), [1,2,5,8,9]);
});

test("SkipList - size", () => {
  const sl = new SkipList<number>();
  sl.insert(1); sl.insert(2); sl.insert(3);
  assert.strictEqual(sl.size(), 3);
  sl.delete(2);
  assert.strictEqual(sl.size(), 2);
});

test("SkipList - floor and ceil", () => {
  const sl = new SkipList<number>();
  [1,3,5,7].forEach(x => sl.insert(x));
  assert.strictEqual(sl.floor(4), 3);
  assert.strictEqual(sl.ceil(4), 5);
});
