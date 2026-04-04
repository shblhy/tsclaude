import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { exponentialSearch } from "./expo_search.js";

describe("exponentialSearch", () => {
  it("should find element at the beginning", () => {
    const arr = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
    assert.equal(exponentialSearch(arr, 1), 0);
  });

  it("should find element at the end", () => {
    const arr = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
    assert.equal(exponentialSearch(arr, 10), 9);
  });

  it("should find element in the middle", () => {
    const arr = [2, 4, 6, 8, 10, 12, 14, 16, 18, 20];
    assert.equal(exponentialSearch(arr, 10), 4);
  });

  it("should return -1 for missing element", () => {
    const arr = [1, 3, 5, 7, 9];
    assert.equal(exponentialSearch(arr, 4), -1);
    assert.equal(exponentialSearch(arr, 0), -1);
    assert.equal(exponentialSearch(arr, 11), -1);
  });

  it("should handle empty array", () => {
    assert.equal(exponentialSearch([], 5), -1);
  });

  it("should handle single element array", () => {
    assert.equal(exponentialSearch([7], 7), 0);
    assert.equal(exponentialSearch([7], 8), -1);
  });

  it("should work with large array", () => {
    const arr = Array.from({ length: 1000 }, (_, i) => i * 3);
    assert.equal(exponentialSearch(arr, 300), 100);
    assert.equal(exponentialSearch(arr, 999), 333);
    assert.equal(exponentialSearch(arr, 1), -1);
  });
});
