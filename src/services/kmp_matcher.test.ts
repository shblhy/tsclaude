import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { KMPMatcher } from "./kmp_matcher.js";

describe("KMPMatcher", () => {
  it("finds all occurrences of pattern", () => {
    const kmp = new KMPMatcher("ababcabab");
    assert.deepEqual(kmp.findAll("abab"), [0, 5]);
  });

  it("returns empty when no match", () => {
    const kmp = new KMPMatcher("hello world");
    assert.deepEqual(kmp.findAll("xyz"), []);
  });

  it("finds first occurrence", () => {
    const kmp = new KMPMatcher("aababcabc");
    assert.equal(kmp.findFirst("abc"), 3);
  });

  it("returns -1 when first not found", () => {
    const kmp = new KMPMatcher("hello");
    assert.equal(kmp.findFirst("xyz"), -1);
  });

  it("handles single char pattern", () => {
    const kmp = new KMPMatcher("banana");
    assert.deepEqual(kmp.findAll("a"), [1, 3, 5]);
  });

  it("handles pattern longer than text", () => {
    const kmp = new KMPMatcher("hi");
    assert.deepEqual(kmp.findAll("hello"), []);
  });

  it("contains returns boolean", () => {
    const kmp = new KMPMatcher("abcdef");
    assert.equal(kmp.contains("cde"), true);
    assert.equal(kmp.contains("xyz"), false);
  });
});
