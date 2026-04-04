import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { maxSumWindow, longestUniqueSubstring } from "./sliding_window.ts";

describe("slidingWindow", () => {
  it("should find max sum subarray of size k", () => {
    assert.strictEqual(maxSumWindow([1,4,2,9,7,3,8], 3), 18);
  });

  it("should find longest substring with unique chars", () => {
    assert.strictEqual(longestUniqueSubstring("abcabcbb"), 3);
    assert.strictEqual(longestUniqueSubstring("bbbbb"), 1);
    assert.strictEqual(longestUniqueSubstring("pwwkew"), 3);
  });
});
