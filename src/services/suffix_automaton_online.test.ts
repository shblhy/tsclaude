import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { SuffixAutomaton } from "./suffix_automaton_online.js";

describe("SuffixAutomaton", () => {
  it("should count distinct substrings", () => {
    const sa = new SuffixAutomaton();
    for (const c of "abab") sa.extend(c);
    assert.equal(sa.countDistinctSubstrings(), 7); // a,b,ab,ba,aba,bab,abab
  });

  it("should check if string contains substring", () => {
    const sa = new SuffixAutomaton();
    for (const c of "hello") sa.extend(c);
    assert.equal(sa.contains("ell"), true);
    assert.equal(sa.contains("world"), false);
  });

  it("should handle repeated chars", () => {
    const sa = new SuffixAutomaton();
    for (const c of "aaa") sa.extend(c);
    assert.equal(sa.countDistinctSubstrings(), 3); // a, aa, aaa
  });

  it("should handle empty string", () => {
    const sa = new SuffixAutomaton();
    assert.equal(sa.countDistinctSubstrings(), 0);
  });
});
