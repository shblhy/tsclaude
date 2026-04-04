import { strict as assert } from "assert";
import { test } from "node:test";
import { GalilRuleSundaySearch } from "./galil_rule_sunday_search";

test("GalilRuleSundaySearch basic match", () => {
  const s = new GalilRuleSundaySearch("hello world");
  assert.deepEqual(s.search("world"), [6]);
});

test("GalilRuleSundaySearch multiple matches", () => {
  const s = new GalilRuleSundaySearch("abababab");
  assert.deepEqual(s.search("aba"), [0, 2, 4]);
});

test("GalilRuleSundaySearch no match", () => {
  const s = new GalilRuleSundaySearch("hello world");
  assert.deepEqual(s.search("xyz"), []);
});

test("GalilRuleSundaySearch match at start", () => {
  const s = new GalilRuleSundaySearch("abcdef");
  assert.deepEqual(s.search("abc"), [0]);
});

test("GalilRuleSundaySearch match at end", () => {
  const s = new GalilRuleSundaySearch("abcdef");
  assert.deepEqual(s.search("def"), [3]);
});

test("GalilRuleSundaySearch single char pattern", () => {
  const s = new GalilRuleSundaySearch("banana");
  assert.deepEqual(s.search("a"), [1, 3, 5]);
});

test("GalilRuleSundaySearch pattern equals text", () => {
  const s = new GalilRuleSundaySearch("abc");
  assert.deepEqual(s.search("abc"), [0]);
});

test("GalilRuleSundaySearch pattern longer than text", () => {
  const s = new GalilRuleSundaySearch("ab");
  assert.deepEqual(s.search("abcdef"), []);
});
