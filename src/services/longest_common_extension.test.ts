import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { LCEQuery } from "./longest_common_extension.js";

describe("LongestCommonExtension", () => {
  it("LCE on same position returns full suffix length", () => {
    const lce = new LCEQuery("abcabc");
    assert.equal(lce.query(0, 0), 6);
    assert.equal(lce.query(3, 3), 3);
  });

  it("LCE on different positions finds common prefix", () => {
    const lce = new LCEQuery("abcabc");
    // s[0..] = "abcabc", s[3..] = "abc"
    assert.equal(lce.query(0, 3), 3); // "abc"
    assert.equal(lce.query(1, 4), 2); // "bc"
    assert.equal(lce.query(2, 5), 1); // "c"
  });

  it("LCE of completely different positions", () => {
    const lce = new LCEQuery("abcd");
    assert.equal(lce.query(0, 2), 0); // 'a' != 'c'
    assert.equal(lce.query(1, 3), 0); // 'b' != 'd'
  });

  it("LCE on repeated string", () => {
    const lce = new LCEQuery("aaaa");
    assert.equal(lce.query(0, 1), 3);
    assert.equal(lce.query(0, 2), 2);
    assert.equal(lce.query(1, 2), 2);
  });

  it("LCE at boundary positions", () => {
    const lce = new LCEQuery("hello");
    assert.equal(lce.query(4, 4), 1); // last char with itself
    assert.equal(lce.query(0, 4), 0); // 'h' != 'o'
  });

  it("single character string", () => {
    const lce = new LCEQuery("x");
    assert.equal(lce.query(0, 0), 1);
  });
});
