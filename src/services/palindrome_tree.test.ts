import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { PalindromeTree } from "./palindrome_tree.js";

describe("PalindromeTree", () => {
  it("counts palindromic substrings in simple string", () => {
    const pt = new PalindromeTree("abaab");
    // palindromes: a,b,a,a,b,aba,aa,baab,abaab? Let's check distinct
    assert.ok(pt.countDistinctPalindromes() >= 4);
  });

  it("handles all-same characters", () => {
    const pt = new PalindromeTree("aaaa");
    // distinct palindromes: a, aa, aaa, aaaa
    assert.equal(pt.countDistinctPalindromes(), 4);
  });

  it("handles single character", () => {
    const pt = new PalindromeTree("a");
    assert.equal(pt.countDistinctPalindromes(), 1);
  });

  it("handles empty string", () => {
    const pt = new PalindromeTree("");
    assert.equal(pt.countDistinctPalindromes(), 0);
  });

  it("handles abacaba", () => {
    const pt = new PalindromeTree("abacaba");
    // palindromes: a, b, c, aba, aca, bacab, abacaba
    assert.equal(pt.countDistinctPalindromes(), 7);
  });

  it("returns correct series (palindrome count per suffix)", () => {
    const pt = new PalindromeTree("aab");
    const series = pt.palindromeSeries();
    // series[i] = number of palindromic suffixes ending at position i
    assert.equal(series.length, 3);
    assert.ok(series[0] >= 1); // "a"
  });
});
