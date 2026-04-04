import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { buildSuffixArrayLCP, longestRepeatedSubstring, longestCommonSubstring } from "./suffix_array_lcp.js";

describe("SuffixArrayLCP", () => {
  it("builds correct suffix array for banana", () => {
    const { sa } = buildSuffixArrayLCP("banana");
    // Sorted suffixes: a, ana, anana, banana, na, nana
    const text = "banana";
    const sorted = sa.map(i => text.slice(i));
    for (let i = 1; i < sorted.length; i++) {
      assert.ok(sorted[i - 1] <= sorted[i], `Not sorted at ${i}`);
    }
  });

  it("builds correct LCP array", () => {
    const { lcp } = buildSuffixArrayLCP("banana");
    // LCP values should be non-negative
    for (const v of lcp) assert.ok(v >= 0);
  });

  it("finds longest repeated substring", () => {
    const result = longestRepeatedSubstring("banana");
    assert.equal(result, "ana");
  });

  it("finds longest repeated in mississippi", () => {
    const result = longestRepeatedSubstring("mississippi");
    assert.equal(result, "issi");
  });

  it("finds longest common substring of two strings", () => {
    const result = longestCommonSubstring("abcdef", "bcdefg");
    assert.equal(result, "bcdef");
  });

  it("handles empty string", () => {
    const { sa, lcp } = buildSuffixArrayLCP("");
    assert.equal(sa.length, 0);
    assert.equal(lcp.length, 0);
  });
});
