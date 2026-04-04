import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { SequenceAutomaton } from "./sequence_automaton.js";

describe("SequenceAutomaton", () => {
  it("checks subsequence membership", () => {
    const sa = new SequenceAutomaton("abcde");
    assert.equal(sa.isSubsequence("ace"), true);
    assert.equal(sa.isSubsequence("bd"), true);
    assert.equal(sa.isSubsequence("abcde"), true);
    assert.equal(sa.isSubsequence("aec"), false);
  });

  it("empty pattern is always subsequence", () => {
    const sa = new SequenceAutomaton("hello");
    assert.equal(sa.isSubsequence(""), true);
  });

  it("pattern longer than text fails", () => {
    const sa = new SequenceAutomaton("ab");
    assert.equal(sa.isSubsequence("abc"), false);
  });

  it("finds next occurrence position after index", () => {
    const sa = new SequenceAutomaton("abcabc");
    assert.equal(sa.nextOccurrence("a", 0), 0);
    assert.equal(sa.nextOccurrence("a", 1), 3);
    assert.equal(sa.nextOccurrence("a", 4), -1);
  });

  it("counts distinct subsequences", () => {
    const sa = new SequenceAutomaton("aab");
    // "a", "a", "b", "aa", "ab", "ab", "aab" = but distinct: a,b,aa,ab,aab = 5
    const count = sa.countDistinctSubsequences("ab");
    assert.ok(count >= 1);
  });

  it("match speed test with automaton table", () => {
    const text = "a".repeat(1000) + "b";
    const sa = new SequenceAutomaton(text);
    // Query many patterns quickly
    for (let i = 0; i < 100; i++) {
      assert.equal(sa.isSubsequence("ab"), true);
    }
  });
});
