import { test } from "node:test";
import assert from "node:assert/strict";
import { spreadsort } from "./spreadsort.js";

test("sorts empty array", () => {
  assert.deepEqual(spreadsort([]), []);
});

test("sorts single element", () => {
  assert.deepEqual(spreadsort([42]), [42]);
});

test("sorts random integers", () => {
  const arr = [5, 2, 8, 1, 9, 3, 7, 4, 6, 0];
  assert.deepEqual(spreadsort(arr), [0,1,2,3,4,5,6,7,8,9]);
});

test("sorts with duplicates", () => {
  assert.deepEqual(spreadsort([3,1,2,1,3,2]), [1,1,2,2,3,3]);
});

test("sorts already sorted", () => {
  assert.deepEqual(spreadsort([1,2,3,4,5]), [1,2,3,4,5]);
});

test("sorts large array", () => {
  const arr = Array.from({length: 1000}, () => Math.floor(Math.random() * 1000));
  const sorted = spreadsort([...arr]);
  const expected = [...arr].sort((a,b) => a - b);
  assert.deepEqual(sorted, expected);
});
