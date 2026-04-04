import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { SuffixArray } from "./suffix_array.js";

describe("SuffixArray", () => {
  it("should build suffix array for simple string", () => {
    const sa = new SuffixArray("banana");
    const order = sa.getSuffixArray();
    // Suffixes sorted: a, ana, anana, banana, na, nana
    assert.deepEqual(order, [5, 3, 1, 0, 4, 2]);
  });

  it("should search for existing pattern", () => {
    const sa = new SuffixArray("banana");
    const positions = sa.search("ana").sort((a, b) => a - b);
    assert.deepEqual(positions, [1, 3]);
  });

  it("should return empty for non-existing pattern", () => {
    const sa = new SuffixArray("banana");
    assert.deepEqual(sa.search("xyz"), []);
  });

  it("should build LCP array", () => {
    const sa = new SuffixArray("banana");
    const lcp = sa.getLCP();
    assert.equal(lcp.length, 6);
    // LCP[0]=0 by convention
    assert.equal(lcp[0], 0);
  });

  it("should search for single char pattern", () => {
    const sa = new SuffixArray("banana");
    const positions = sa.search("a");
    assert.equal(positions.length, 3); // a appears at 1, 3, 5
    assert.deepEqual(positions.sort((a, b) => a - b), [1, 3, 5]);
  });

  it("should handle repeated characters", () => {
    const sa = new SuffixArray("aaa");
    const positions = sa.search("a");
    assert.equal(positions.length, 3);
  });

  it("should find full string as pattern", () => {
    const sa = new SuffixArray("hello");
    assert.deepEqual(sa.search("hello"), [0]);
  });
});
