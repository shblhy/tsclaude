import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { buildSuffixArrayDC3, buildLCPArray } from "./suffix_array_dc3.js";

describe("SuffixArrayDC3", () => {
  it("builds correct suffix array for banana", () => {
    const sa = buildSuffixArrayDC3("banana");
    // banana suffixes sorted: a, ana, anana, banana, na, nana
    // indices:                5, 3,   1,     0,      4,  2
    assert.deepEqual(sa, [5, 3, 1, 0, 4, 2]);
  });

  it("builds correct suffix array for mississippi", () => {
    const sa = buildSuffixArrayDC3("mississippi");
    assert.equal(sa.length, 11);
    // verify sorted order
    for (let i = 1; i < sa.length; i++) {
      const s = "mississippi";
      assert.ok(s.slice(sa[i - 1]) < s.slice(sa[i]));
    }
  });

  it("handles single character", () => {
    const sa = buildSuffixArrayDC3("a");
    assert.deepEqual(sa, [0]);
  });

  it("handles two characters", () => {
    const sa = buildSuffixArrayDC3("ab");
    assert.deepEqual(sa, [0, 1]);
  });

  it("handles repeated characters", () => {
    const sa = buildSuffixArrayDC3("aaaa");
    assert.deepEqual(sa, [3, 2, 1, 0]);
  });

  it("builds correct LCP array", () => {
    const s = "banana";
    const sa = buildSuffixArrayDC3(s);
    const lcp = buildLCPArray(s, sa);
    // LCP between consecutive sorted suffixes
    assert.equal(lcp.length, s.length);
    assert.equal(lcp[0], 0); // first has no predecessor
    // lcp[1]: lcp("a","ana") = 1
    assert.equal(lcp[1], 1);
  });
});
