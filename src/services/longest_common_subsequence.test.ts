import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { lcs } from "./longest_common_subsequence.ts";

describe("lcs", () => {
  it("should find LCS length", () => {
    assert.strictEqual(lcs("ABCBDAB", "BDCAB").length, 4);
  });

  it("should return LCS string", () => {
    const result = lcs("AGGTAB", "GXTXAYB");
    assert.strictEqual(result.length, 4);
  });

  it("should return empty for no common", () => {
    assert.strictEqual(lcs("abc", "xyz").length, 0);
  });
});
