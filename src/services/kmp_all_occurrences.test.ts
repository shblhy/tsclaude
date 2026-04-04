import { strict as assert } from "assert";
import { test } from "node:test";
import { KnuthMorrisPrattAll } from "./kmp_all_occurrences";

test("KMPAll single occurrence", () => {
  const kmp = new KnuthMorrisPrattAll("hello world");
  assert.deepEqual(kmp.findAll("world"), [6]);
});

test("KMPAll multiple occurrences", () => {
  const kmp = new KnuthMorrisPrattAll("ababcababcabc");
  assert.deepEqual(kmp.findAll("abc"), [2, 7, 10]);
});

test("KMPAll no occurrence", () => {
  const kmp = new KnuthMorrisPrattAll("hello world");
  assert.deepEqual(kmp.findAll("xyz"), []);
});

test("KMPAll overlapping pattern", () => {
  const kmp = new KnuthMorrisPrattAll("aaaaaa");
  assert.deepEqual(kmp.findAll("aaa"), [0, 1, 2, 3]);
});

test("KMPAll pattern equals text", () => {
  const kmp = new KnuthMorrisPrattAll("abc");
  assert.deepEqual(kmp.findAll("abc"), [0]);
});

test("KMPAll pattern longer than text", () => {
  const kmp = new KnuthMorrisPrattAll("ab");
  assert.deepEqual(kmp.findAll("abc"), []);
});

test("KMPAll count occurrences", () => {
  const kmp = new KnuthMorrisPrattAll("mississippi");
  assert.equal(kmp.countOccurrences("ss"), 2);
  assert.equal(kmp.countOccurrences("issi"), 2);
});

test("KMPAll failure function", () => {
  const kmp = new KnuthMorrisPrattAll("text");
  const f = kmp.buildFailure("ababc");
  assert.deepEqual(f, [0, 0, 1, 2, 0]);
});
