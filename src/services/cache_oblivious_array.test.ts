import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { CacheObliviousArray } from "./cache_oblivious_array.js";

describe("CacheObliviousArray", () => {
  it("builds from sorted array", () => {
    const arr = [1, 2, 3, 4, 5, 6, 7, 8];
    const coa = CacheObliviousArray.fromSorted(arr);
    for (const v of arr) {
      assert.equal(coa.search(v), true);
    }
  });

  it("returns false for missing elements", () => {
    const coa = CacheObliviousArray.fromSorted([2, 4, 6, 8, 10]);
    assert.equal(coa.search(1), false);
    assert.equal(coa.search(3), false);
    assert.equal(coa.search(11), false);
  });

  it("supports predecessor query", () => {
    const coa = CacheObliviousArray.fromSorted([10, 20, 30, 40, 50]);
    assert.equal(coa.predecessor(35), 30);
    assert.equal(coa.predecessor(10), null);
    assert.equal(coa.predecessor(55), 50);
  });

  it("supports successor query", () => {
    const coa = CacheObliviousArray.fromSorted([10, 20, 30, 40, 50]);
    assert.equal(coa.successor(25), 30);
    assert.equal(coa.successor(50), null);
    assert.equal(coa.successor(5), 10);
  });

  it("handles single element", () => {
    const coa = CacheObliviousArray.fromSorted([42]);
    assert.equal(coa.search(42), true);
    assert.equal(coa.search(43), false);
    assert.equal(coa.predecessor(100), 42);
    assert.equal(coa.successor(0), 42);
  });

  it("works with large arrays", () => {
    const arr = Array.from({ length: 64 }, (_, i) => i * 2);
    const coa = CacheObliviousArray.fromSorted(arr);
    assert.equal(coa.search(64), true);
    assert.equal(coa.search(65), false);
    assert.equal(coa.successor(63), 64);
    assert.equal(coa.predecessor(63), 62);
  });
});
