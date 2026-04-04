import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { LongestCommonSubsequence } from "./longest_common_subsequence.js";

describe("LongestCommonSubsequence", () => {
  it("should compute LCS length", () => {
    assert.equal(LongestCommonSubsequence.length("ABCBDAB", "BDCAB"), 4);
  });

  it("should return LCS string", () => {
    const lcs = LongestCommonSubsequence.lcs("ABCBDAB", "BDCAB");
    // One valid LCS is BCAB or BDAB
    assert.equal(lcs.length, 4);
    // Verify it is a subsequence of both
    assert.ok(isSubsequence(lcs, "ABCBDAB"));
    assert.ok(isSubsequence(lcs, "BDCAB"));
  });

  it("should handle empty strings", () => {
    assert.equal(LongestCommonSubsequence.length("", "ABCD"), 0);
    assert.equal(LongestCommonSubsequence.length("ABCD", ""), 0);
    assert.equal(LongestCommonSubsequence.lcs("", ""), "");
  });

  it("should handle identical strings", () => {
    assert.equal(LongestCommonSubsequence.length("ABCD", "ABCD"), 4);
    assert.equal(LongestCommonSubsequence.lcs("ABCD", "ABCD"), "ABCD");
  });

  it("should handle no common characters", () => {
    assert.equal(LongestCommonSubsequence.length("AAAA", "BBBB"), 0);
  });

  it("should compute edit distance hint", () => {
    // LCS length can derive similarity
    const a = "kitten";
    const b = "sitting";
    const lcsLen = LongestCommonSubsequence.length(a, b);
    assert.ok(lcsLen > 0);
  });
});

function isSubsequence(sub: string, str: string): boolean {
  let si = 0;
  for (let i = 0; i < str.length && si < sub.length; i++) {
    if (str[i] === sub[si]) si++;
  }
  return si === sub.length;
}
