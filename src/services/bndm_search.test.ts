import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { bndmSearch, bndmSearchAll } from "./bndm_search.js";

describe("bndmSearch", () => {
  it("returns -1 when not found", () => {
    assert.equal(bndmSearch("hello", "xyz"), -1);
  });

  it("finds at beginning", () => {
    assert.equal(bndmSearch("hello", "hel"), 0);
  });

  it("finds at end", () => {
    assert.equal(bndmSearch("hello", "llo"), 2);
  });

  it("finds in middle", () => {
    assert.equal(bndmSearch("abcdefg", "cde"), 2);
  });

  it("handles single char pattern", () => {
    assert.equal(bndmSearch("hello", "l"), 2);
  });

  it("handles pattern equal to text", () => {
    assert.equal(bndmSearch("abc", "abc"), 0);
  });

  it("handles pattern longer than text", () => {
    assert.equal(bndmSearch("hi", "hello"), -1);
  });

  it("finds first occurrence of repeating pattern", () => {
    assert.equal(bndmSearch("ababab", "aba"), 0);
  });
});

describe("bndmSearchAll", () => {
  it("finds all occurrences", () => {
    assert.deepEqual(bndmSearchAll("ababab", "ab"), [0, 2, 4]);
  });

  it("returns empty for no match", () => {
    assert.deepEqual(bndmSearchAll("hello", "xyz"), []);
  });
});
