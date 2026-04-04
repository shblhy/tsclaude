import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { RegexNFA } from "./regex_nfa.js";

describe("RegexNFA", () => {
  it("matches literal characters", () => {
    const nfa = new RegexNFA("abc");
    assert.equal(nfa.match("abc"), true);
    assert.equal(nfa.match("ab"), false);
    assert.equal(nfa.match("abcd"), false);
  });

  it("handles dot wildcard", () => {
    const nfa = new RegexNFA("a.c");
    assert.equal(nfa.match("abc"), true);
    assert.equal(nfa.match("axc"), true);
    assert.equal(nfa.match("ac"), false);
  });

  it("handles star quantifier", () => {
    const nfa = new RegexNFA("ab*c");
    assert.equal(nfa.match("ac"), true);
    assert.equal(nfa.match("abc"), true);
    assert.equal(nfa.match("abbc"), true);
    assert.equal(nfa.match("abbbc"), true);
    assert.equal(nfa.match("adc"), false);
  });

  it("handles dot-star", () => {
    const nfa = new RegexNFA("a.*c");
    assert.equal(nfa.match("ac"), true);
    assert.equal(nfa.match("abc"), true);
    assert.equal(nfa.match("axyzc"), true);
    assert.equal(nfa.match("ab"), false);
  });

  it("handles plus quantifier", () => {
    const nfa = new RegexNFA("ab+c");
    assert.equal(nfa.match("abc"), true);
    assert.equal(nfa.match("abbc"), true);
    assert.equal(nfa.match("ac"), false);
  });

  it("handles question mark quantifier", () => {
    const nfa = new RegexNFA("ab?c");
    assert.equal(nfa.match("ac"), true);
    assert.equal(nfa.match("abc"), true);
    assert.equal(nfa.match("abbc"), false);
  });
});
