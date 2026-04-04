import { test } from "node:test";
import assert from "node:assert/strict";
import { SuffixOracle } from "./suffix_oracle.js";

test("recognizes all substrings", () => {
  const oracle = new SuffixOracle("abab");
  assert.ok(oracle.accept("a"));
  assert.ok(oracle.accept("b"));
  assert.ok(oracle.accept("ab"));
  assert.ok(oracle.accept("ba"));
  assert.ok(oracle.accept("aba"));
  assert.ok(oracle.accept("bab"));
  assert.ok(oracle.accept("abab"));
});

test("rejects non-substrings", () => {
  const oracle = new SuffixOracle("abab");
  assert.ok(!oracle.accept("c"));
  assert.ok(!oracle.accept("aab"));
  assert.ok(!oracle.accept("ababab"));
});

test("empty string", () => {
  const oracle = new SuffixOracle("");
  assert.ok(!oracle.accept("a"));
});

test("single char", () => {
  const oracle = new SuffixOracle("x");
  assert.ok(oracle.accept("x"));
  assert.ok(!oracle.accept("y"));
});

test("repeated chars", () => {
  const oracle = new SuffixOracle("aaa");
  assert.ok(oracle.accept("a"));
  assert.ok(oracle.accept("aa"));
  assert.ok(oracle.accept("aaa"));
  assert.ok(!oracle.accept("aaaa"));
  assert.ok(!oracle.accept("b"));
});
