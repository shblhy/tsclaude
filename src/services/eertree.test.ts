import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { EertreeNode, buildEertree, countPalindromes, longestPalindrome } from "./eertree.js";

describe("buildEertree", () => {
  it("counts distinct palindromic substrings of abaab", () => {
    // Palindromes: a, b, aba, aa, baab, abaab? Let's check
    // "abaab": a, b, aba, aa, baab, abaab -> but abaab reversed is baaba != abaab
    // distinct palindromes: a, b, aba, aa, baab => 5
    const tree = buildEertree("abaab");
    assert.equal(countPalindromes(tree), 5);
  });

  it("counts distinct palindromes in simple string", () => {
    // "aaa" palindromes: a, aa, aaa => 3
    const tree = buildEertree("aaa");
    assert.equal(countPalindromes(tree), 3);
  });

  it("counts distinct palindromes in abcba", () => {
    // a, b, c, bcb, abcba => 5
    const tree = buildEertree("abcba");
    assert.equal(countPalindromes(tree), 5);
  });

  it("handles empty string", () => {
    const tree = buildEertree("");
    assert.equal(countPalindromes(tree), 0);
  });

  it("finds longest palindromic substring", () => {
    assert.equal(longestPalindrome("babad"), 3); // bab or aba
    assert.equal(longestPalindrome("cbbd"), 2);   // bb
    assert.equal(longestPalindrome("racecar"), 7); // racecar itself
    assert.equal(longestPalindrome("a"), 1);
  });
});
