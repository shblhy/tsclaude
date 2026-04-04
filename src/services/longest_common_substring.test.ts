import { strict as assert } from "assert";
import { test } from "node:test";
import {
  longestCommonSubstring,
  allCommonSubstrings,
  lcpArrayFromSuffixArray,
} from "./longest_common_substring.js";

test("longestCommonSubstring: basic case", () => {
  const result = longestCommonSubstring("abcdef", "zcdemf");
  assert.equal(result, "cde");
});

test("longestCommonSubstring: no common substring", () => {
  const result = longestCommonSubstring("abc", "xyz");
  assert.equal(result, "");
});

test("longestCommonSubstring: identical strings", () => {
  const result = longestCommonSubstring("hello", "hello");
  assert.equal(result, "hello");
});

test("longestCommonSubstring: one is substring of other", () => {
  const result = longestCommonSubstring("hello world", "world");
  assert.equal(result, "world");
});

test("longestCommonSubstring: single character match", () => {
  const result = longestCommonSubstring("abc", "cde");
  assert.equal(result, "c");
});

test("longestCommonSubstring: multiple candidates", () => {
  // "ab" and "de" are equal length
  const result = longestCommonSubstring("abcde", "abxde");
  assert.ok(result === "ab" || result === "de");
});

test("allCommonSubstrings: finds all common substrings", () => {
  const result = allCommonSubstrings("abcabc", "abc");
  assert.ok(result.length > 0);
  assert.ok(result.includes("abc"));
  assert.ok(result.some((s) => s.length >= 2));
});

test("lcpArrayFromSuffixArray: basic LCP", () => {
  // For string "banana", SA = [5,3,1,0,4,2] -> lcp = [0,1,3,0,0,2]
  const str = "banana";
  const sa = [5, 3, 1, 0, 4, 2];
  const lcp = lcpArrayFromSuffixArray(str, sa);
  assert.equal(lcp[0], 0); // first entry is 0 by convention
  assert.equal(lcp[2], 3); // "ana" and "anana" share "ana" prefix
});

test("longestCommonSubstring: empty string", () => {
  assert.equal(longestCommonSubstring("", "abc"), "");
  assert.equal(longestCommonSubstring("abc", ""), "");
});
