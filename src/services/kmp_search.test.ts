import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { kmpSearch } from "./kmp_search.ts";

describe("kmpSearch", () => {
  it("should find all occurrences", () => {
    const result = kmpSearch("AABAACAADAABAABA", "AABA");
    assert.deepStrictEqual(result, [0, 9, 12]);
  });

  it("should return empty for no match", () => {
    assert.deepStrictEqual(kmpSearch("hello", "xyz"), []);
  });

  it("should handle single char pattern", () => {
    assert.deepStrictEqual(kmpSearch("abca", "a"), [0, 3]);
  });
});
