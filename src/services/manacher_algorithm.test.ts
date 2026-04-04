import { strict as assert } from "assert";
import { test } from "node:test";
import { manacher, longestPalindrome, countPalindromes } from "./manacher_algorithm.js";

test("Manacher - longest palindrome odd", () => {
  assert.strictEqual(longestPalindrome("racecar"), "racecar");
});

test("Manacher - longest palindrome even", () => {
  assert.strictEqual(longestPalindrome("abba"), "abba");
});

test("Manacher - longest palindrome in string", () => {
  const lp = longestPalindrome("babad");
  assert.ok(lp === "bab" || lp === "aba");
});

test("Manacher - count all palindromes", () => {
  // "aaa" has palindromes: a,a,a,aa,aa,aaa = 6
  assert.strictEqual(countPalindromes("aaa"), 6);
});

test("Manacher - radius array", () => {
  const r = manacher("aba");
  // transformed: #a#b#a# -> odd palindromes at center b have radius 1 (covers "aba")
  assert.ok(r.some(v => v >= 1));
});

test("Manacher - single character", () => {
  assert.strictEqual(longestPalindrome("a"), "a");
  assert.strictEqual(countPalindromes("a"), 1);
});
