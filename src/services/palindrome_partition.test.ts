import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { PalindromePartition } from "./palindrome_partition.js";

describe("PalindromePartition", () => {
  it("minimum cuts for aab = 1", () => {
    const pp = new PalindromePartition();
    assert.equal(pp.minCuts("aab"), 1); // a|ab no, aa|b yes
  });

  it("minimum cuts for palindrome is 0", () => {
    const pp = new PalindromePartition();
    assert.equal(pp.minCuts("racecar"), 0);
    assert.equal(pp.minCuts("a"), 0);
  });

  it("minimum cuts for abcde = 4", () => {
    const pp = new PalindromePartition();
    assert.equal(pp.minCuts("abcde"), 4);
  });

  it("finds all palindrome partitions", () => {
    const pp = new PalindromePartition();
    const parts = pp.allPartitions("aab");
    assert.ok(Array.isArray(parts));
    assert.ok(parts.length > 0);
    // Each partition should have all palindromic substrings
    for (const part of parts) {
      for (const s of part) {
        assert.equal(s, s.split("").reverse().join(""), `${s} should be palindrome`);
      }
    }
  });

  it("empty string has 0 cuts", () => {
    const pp = new PalindromePartition();
    assert.equal(pp.minCuts(""), 0);
  });
});
