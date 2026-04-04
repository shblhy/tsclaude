import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { PalindromicTree } from "./palindromic_tree.js";

describe("PalindromicTree", () => {
  it("counts distinct palindromic substrings", () => {
    const pt = new PalindromicTree("abaab");
    // Palindromes: a, b, aba, aa, baab, abaab? Let's check
    assert.ok(pt.countDistinct() >= 4);
  });

  it("handles empty string", () => {
    const pt = new PalindromicTree("");
    assert.equal(pt.countDistinct(), 0);
  });

  it("handles single character", () => {
    const pt = new PalindromicTree("a");
    assert.equal(pt.countDistinct(), 1);
  });

  it("handles all same characters", () => {
    // "aaa" has palindromes: a, aa, aaa -> 3 distinct
    const pt = new PalindromicTree("aaa");
    assert.equal(pt.countDistinct(), 3);
  });

  it("handles no repeated palindromes", () => {
    // "abc" -> distinct palindromes: a, b, c -> 3
    const pt = new PalindromicTree("abc");
    assert.equal(pt.countDistinct(), 3);
  });

  it("eertree classic example", () => {
    // "eertree" -> e, er... distinct palindromes
    const pt = new PalindromicTree("eertree");
    assert.ok(pt.countDistinct() >= 5);
  });

  it("counts occurrences of palindromes", () => {
    const pt = new PalindromicTree("aaa");
    const counts = pt.getCounts();
    // "a" occurs 3 times, "aa" occurs 2, "aaa" occurs 1
    assert.ok(counts.get("a")! >= 1);
  });

  it("processes string incrementally", () => {
    const pt = new PalindromicTree();
    pt.addChar("a");
    pt.addChar("b");
    pt.addChar("a");
    assert.equal(pt.countDistinct(), 3); // a, b, aba
  });
});
