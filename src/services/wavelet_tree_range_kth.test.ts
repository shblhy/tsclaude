import { test } from "node:test";
import assert from "node:assert/strict";
import { WaveletTreeRangeKth } from "./wavelet_tree_range_kth.js";

test("kth smallest in full range", () => {
  const arr = [3, 1, 4, 1, 5, 9, 2, 6];
  const wt = new WaveletTreeRangeKth(arr);
  assert.strictEqual(wt.kth(0, 7, 1), 1);
  assert.strictEqual(wt.kth(0, 7, 2), 1);
  assert.strictEqual(wt.kth(0, 7, 3), 2);
  assert.strictEqual(wt.kth(0, 7, 8), 9);
});

test("kth smallest in subrange", () => {
  const arr = [5, 3, 1, 4, 2];
  const wt = new WaveletTreeRangeKth(arr);
  assert.strictEqual(wt.kth(0, 4, 1), 1);
  assert.strictEqual(wt.kth(0, 4, 3), 3);
  assert.strictEqual(wt.kth(1, 3, 1), 1); // [3,1,4] -> min=1
});

test("count less than value in range", () => {
  const arr = [3, 1, 4, 1, 5, 9, 2, 6];
  const wt = new WaveletTreeRangeKth(arr);
  assert.strictEqual(wt.countLess(0, 7, 4), 4); // 3,1,1,2 < 4
});

test("single element", () => {
  const arr = [42];
  const wt = new WaveletTreeRangeKth(arr);
  assert.strictEqual(wt.kth(0, 0, 1), 42);
});
