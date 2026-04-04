import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { ManacherEven } from "./manacher_even.js";

describe("ManacherEven", () => {
  it("finds longest even palindrome", () => {
    const m = new ManacherEven("abbacd");
    assert.equal(m.longestPalindrome(), "abba");
  });

  it("finds longest odd palindrome via full API", () => {
    const m = new ManacherEven("racecar");
    assert.equal(m.longestPalindrome(), "racecar");
  });

  it("returns character itself when no palindrome longer than 1", () => {
    const m = new ManacherEven("abcd");
    assert.equal(m.longestPalindrome().length, 1);
  });

  it("even palindrome radius array is correct", () => {
    const m = new ManacherEven("aabbaa");
    const radii = m.evenRadii();
    // "aabbaa": evenRadii[3] = 3 means 3-char half = "aab" mirror = 6-char "aabbaa"
    assert.ok(radii[3] >= 3);
    // index 1: "aa" => radius 1
    assert.ok(radii[1] >= 1);
  });

  it("all same characters", () => {
    const m = new ManacherEven("aaaa");
    assert.equal(m.longestPalindrome(), "aaaa");
  });

  it("counts all palindromic substrings", () => {
    const m = new ManacherEven("aaa");
    const count = m.countPalindromes();
    // "a"x3, "aa"x2, "aaa"x1 = 6
    assert.equal(count, 6);
  });
});
