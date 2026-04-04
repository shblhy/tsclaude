import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { interpolationSearch } from "./interpolation_search.js";

describe("interpolationSearch", () => {
  it("should find element in uniformly distributed array", () => {
    const arr = [1, 3, 5, 7, 9, 11, 13, 15, 17, 19];
    assert.equal(interpolationSearch(arr, 7), 3);
    assert.equal(interpolationSearch(arr, 1), 0);
    assert.equal(interpolationSearch(arr, 19), 9);
  });

  it("should return -1 when element not found", () => {
    const arr = [2, 4, 6, 8, 10];
    assert.equal(interpolationSearch(arr, 5), -1);
    assert.equal(interpolationSearch(arr, 0), -1);
    assert.equal(interpolationSearch(arr, 12), -1);
  });

  it("should handle single-element array", () => {
    assert.equal(interpolationSearch([42], 42), 0);
    assert.equal(interpolationSearch([42], 1), -1);
  });

  it("should handle empty array", () => {
    assert.equal(interpolationSearch([], 5), -1);
  });

  it("should work with large uniformly distributed array", () => {
    const arr = Array.from({ length: 100 }, (_, i) => i * 2); // 0,2,4,...,198
    assert.equal(interpolationSearch(arr, 50), 25);
    assert.equal(interpolationSearch(arr, 198), 99);
    assert.equal(interpolationSearch(arr, 100), 50);
    assert.equal(interpolationSearch(arr, 101), -1);
  });

  it("should handle duplicate values at boundaries", () => {
    const arr = [1, 2, 3, 4, 5];
    assert.equal(interpolationSearch(arr, 3), 2);
  });
});
