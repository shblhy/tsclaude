import { strict as assert } from "assert";
import { test } from "node:test";
import { flashSort, flashSortGeneric } from "./flash_sort.js";

test("flashSort sorts empty array", () => {
  assert.deepStrictEqual(flashSort([]), []);
});

test("flashSort sorts single element", () => {
  assert.deepStrictEqual(flashSort([5]), [5]);
});

test("flashSort sorts two elements", () => {
  assert.deepStrictEqual(flashSort([3, 1]), [1, 3]);
});

test("flashSort sorts random integers", () => {
  const arr = [64, 25, 12, 22, 11, 45, 88, 3, 77, 50];
  const result = flashSort(arr);
  assert.deepStrictEqual(result, [...arr].sort((a, b) => a - b));
});

test("flashSort sorts already sorted array", () => {
  const arr = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
  assert.deepStrictEqual(flashSort(arr), arr);
});

test("flashSort sorts reverse sorted array", () => {
  const arr = [10, 9, 8, 7, 6, 5, 4, 3, 2, 1];
  assert.deepStrictEqual(flashSort(arr), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
});

test("flashSort handles duplicate values", () => {
  const arr = [3, 1, 4, 1, 5, 9, 2, 6, 5, 3, 5];
  const result = flashSort(arr);
  assert.deepStrictEqual(result, [...arr].sort((a, b) => a - b));
});

test("flashSort handles negative numbers", () => {
  const arr = [-5, 3, -2, 8, -1, 0, 4];
  const result = flashSort(arr);
  assert.deepStrictEqual(result, [...arr].sort((a, b) => a - b));
});

test("flashSortGeneric sorts strings", () => {
  const arr = ["banana", "apple", "cherry", "date"];
  const result = flashSortGeneric(arr, (s) => s.charCodeAt(0));
  assert.deepStrictEqual(result, ["apple", "banana", "cherry", "date"]);
});

test("flashSort large array", () => {
  const arr = Array.from({ length: 1000 }, () => Math.floor(Math.random() * 10000));
  const result = flashSort(arr);
  const expected = [...arr].sort((a, b) => a - b);
  assert.deepStrictEqual(result, expected);
});
