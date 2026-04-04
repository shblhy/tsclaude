import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { fibonacciSearch, fibonacciSearchAll } from "./fibonacci_search.js";

describe("FibonacciSearch", () => {
  it("finds element in sorted array", () => {
    const arr = [1, 3, 5, 7, 9, 11, 13, 15];
    assert.equal(fibonacciSearch(arr, 7), 3);
    assert.equal(fibonacciSearch(arr, 1), 0);
    assert.equal(fibonacciSearch(arr, 15), 7);
  });

  it("returns -1 for missing element", () => {
    const arr = [2, 4, 6, 8, 10];
    assert.equal(fibonacciSearch(arr, 5), -1);
    assert.equal(fibonacciSearch(arr, 0), -1);
    assert.equal(fibonacciSearch(arr, 12), -1);
  });

  it("handles single element array", () => {
    assert.equal(fibonacciSearch([42], 42), 0);
    assert.equal(fibonacciSearch([42], 1), -1);
  });

  it("handles empty array", () => {
    assert.equal(fibonacciSearch([], 5), -1);
  });

  it("works with large array", () => {
    const arr = Array.from({ length: 100 }, (_, i) => i * 2);
    assert.equal(fibonacciSearch(arr, 50), 25);
    assert.equal(fibonacciSearch(arr, 198), 99);
  });

  it("finds all occurrences with fibonacciSearchAll", () => {
    const arr = [1, 2, 3, 3, 3, 4, 5];
    const indices = fibonacciSearchAll(arr, 3);
    assert.deepEqual(indices, [2, 3, 4]);
  });

  it("fibonacciSearchAll returns empty for missing", () => {
    const arr = [1, 2, 4, 5];
    assert.deepEqual(fibonacciSearchAll(arr, 3), []);
  });

  it("handles duplicates at boundaries", () => {
    const arr = [1, 1, 1, 1, 1];
    const indices = fibonacciSearchAll(arr, 1);
    assert.equal(indices.length, 5);
  });
});
