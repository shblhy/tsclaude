import { test } from "node:test";
import assert from "node:assert/strict";
import { fordJohnsonSort } from "./ford_johnson_sort.js";

test("sorts empty array", () => {
  assert.deepEqual(fordJohnsonSort([]), []);
});

test("sorts single element", () => {
  assert.deepEqual(fordJohnsonSort([5]), [5]);
});

test("sorts small arrays", () => {
  assert.deepEqual(fordJohnsonSort([3,1,2]), [1,2,3]);
  assert.deepEqual(fordJohnsonSort([5,4,3,2,1]), [1,2,3,4,5]);
});

test("sorts with duplicates", () => {
  assert.deepEqual(fordJohnsonSort([3,1,2,1,3]), [1,1,2,3,3]);
});

test("already sorted", () => {
  const arr = [1,2,3,4,5,6,7,8];
  assert.deepEqual(fordJohnsonSort([...arr]), arr);
});

test("sorts 10 elements", () => {
  const arr = [9,3,7,1,5,8,2,6,4,10];
  assert.deepEqual(fordJohnsonSort(arr), [1,2,3,4,5,6,7,8,9,10]);
});
