import { test } from "node:test";
import assert from "node:assert/strict";
import { smoothsort } from "./smoothsort.js";

test("sorts empty array", () => {
  assert.deepEqual(smoothsort([]), []);
});

test("sorts single element", () => {
  assert.deepEqual(smoothsort([1]), [1]);
});

test("sorts small array", () => {
  assert.deepEqual(smoothsort([3,1,4,1,5,9,2,6]), [1,1,2,3,4,5,6,9]);
});

test("already sorted returns same", () => {
  const arr = [1,2,3,4,5];
  assert.deepEqual(smoothsort([...arr]), arr);
});

test("reverse sorted", () => {
  assert.deepEqual(smoothsort([5,4,3,2,1]), [1,2,3,4,5]);
});

test("large array", () => {
  const arr = Array.from({length: 100}, (_, i) => 100 - i);
  const sorted = smoothsort(arr);
  for (let i = 1; i < sorted.length; i++) {
    assert.ok(sorted[i] >= sorted[i-1]);
  }
});
