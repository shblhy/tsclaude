import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { twoWaySearch, twoWaySearchAll } from "./two_way_string_match.js";

describe("twoWaySearch", () => {
  it("returns -1 when pattern not found", () => {
    assert.equal(twoWaySearch("hello", "xyz"), -1);
  });

  it("finds pattern at beginning", () => {
    assert.equal(twoWaySearch("hello world", "hello"), 0);
  });

  it("finds pattern at end", () => {
    assert.equal(twoWaySearch("hello world", "world"), 6);
  });

  it("finds pattern in middle", () => {
    assert.equal(twoWaySearch("abcdefg", "cde"), 2);
  });

  it("handles empty pattern", () => {
    assert.equal(twoWaySearch("hello", ""), 0);
  });

  it("handles pattern longer than text", () => {
    assert.equal(twoWaySearch("hi", "hello"), -1);
  });

  it("finds first occurrence of repeated pattern", () => {
    assert.equal(twoWaySearch("ababab", "aba"), 0);
  });

  it("works with single char pattern", () => {
    assert.equal(twoWaySearch("hello", "l"), 2);
  });

  it("handles pattern equal to text", () => {
    assert.equal(twoWaySearch("abc", "abc"), 0);
  });

  it("returns all occurrences", () => {
    assert.deepEqual(twoWaySearchAll("ababab", "ab"), [0, 2, 4]);
  });
});
