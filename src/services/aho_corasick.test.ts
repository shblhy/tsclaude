import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { AhoCorasick } from "./aho_corasick.js";

describe("AhoCorasick", () => {
  it("should find single pattern", () => {
    const ac = new AhoCorasick(["he"]);
    const matches = ac.search("ushers");
    assert.deepEqual(matches, [{ pattern: "he", position: 2 }]);
  });

  it("should find multiple patterns", () => {
    const ac = new AhoCorasick(["he", "she", "his", "hers"]);
    const matches = ac.search("ushers");
    const found = matches.map(m => m.pattern).sort();
    assert.deepEqual(found, ["he", "hers", "she"]);
  });

  it("should find overlapping patterns", () => {
    const ac = new AhoCorasick(["a", "aa", "aaa"]);
    const matches = ac.search("aaa");
    assert.equal(matches.filter(m => m.pattern === "a").length, 3);
    assert.equal(matches.filter(m => m.pattern === "aa").length, 2);
    assert.equal(matches.filter(m => m.pattern === "aaa").length, 1);
  });

  it("should return empty for no match", () => {
    const ac = new AhoCorasick(["xyz"]);
    assert.deepEqual(ac.search("hello world"), []);
  });

  it("should handle pattern at start", () => {
    const ac = new AhoCorasick(["hello"]);
    const matches = ac.search("hello world");
    assert.equal(matches.length, 1);
    assert.equal(matches[0].position, 0);
  });

  it("should handle pattern at end", () => {
    const ac = new AhoCorasick(["world"]);
    const matches = ac.search("hello world");
    assert.equal(matches.length, 1);
    assert.equal(matches[0].position, 6);
  });
});
