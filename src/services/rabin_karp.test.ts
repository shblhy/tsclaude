import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { rabinKarp } from "./rabin_karp.ts";

describe("rabinKarp", () => {
  it("should find all pattern occurrences", () => {
    assert.deepStrictEqual(rabinKarp("ABCABCABC", "ABC"), [0, 3, 6]);
  });

  it("should return empty for no match", () => {
    assert.deepStrictEqual(rabinKarp("hello", "xyz"), []);
  });

  it("should handle pattern equal to text", () => {
    assert.deepStrictEqual(rabinKarp("abc", "abc"), [0]);
  });
});
