import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { levenshtein } from "./levenshtein.ts";

describe("levenshtein", () => {
  it("should compute edit distance", () => {
    assert.strictEqual(levenshtein("kitten", "sitting"), 3);
    assert.strictEqual(levenshtein("", "abc"), 3);
    assert.strictEqual(levenshtein("abc", ""), 3);
  });

  it("should return 0 for equal strings", () => {
    assert.strictEqual(levenshtein("hello", "hello"), 0);
  });

  it("should handle single char difference", () => {
    assert.strictEqual(levenshtein("cat", "cut"), 1);
  });
});
