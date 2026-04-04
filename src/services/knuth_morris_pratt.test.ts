import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { kmpSearch, kmpBuildTable, kmpSearchAll } from "./knuth_morris_pratt.js";

describe("KnuthMorrisPratt", () => {
  it("builds failure function table", () => {
    assert.deepEqual(kmpBuildTable("ababc"), [0, 0, 1, 2, 0]);
    assert.deepEqual(kmpBuildTable("aabaa"), [0, 1, 0, 1, 2]);
    assert.deepEqual(kmpBuildTable("abcabc"), [0, 0, 0, 1, 2, 3]);
  });

  it("finds first occurrence", () => {
    assert.equal(kmpSearch("abcxabcde", "abcd"), 4);
    assert.equal(kmpSearch("aaaa", "aaa"), 0);
    assert.equal(kmpSearch("hello", "world"), -1);
  });

  it("finds all occurrences", () => {
    assert.deepEqual(kmpSearchAll("aabaab", "aab"), [0, 3]);
    assert.deepEqual(kmpSearchAll("abababab", "abab"), [0, 2, 4]);
    assert.deepEqual(kmpSearchAll("aaaa", "aa"), [0, 1, 2]);
  });

  it("handles edge cases", () => {
    assert.equal(kmpSearch("", "a"), -1);
    assert.equal(kmpSearch("a", ""), 0);
    assert.equal(kmpSearch("abc", "abcd"), -1);
  });
});
