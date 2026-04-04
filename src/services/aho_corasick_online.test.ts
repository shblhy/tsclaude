import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { AhoCorasickOnline } from "./aho_corasick_online.js";

describe("AhoCorasickOnline", () => {
  it("should find all pattern matches", () => {
    const ac = new AhoCorasickOnline();
    ac.addPattern("he");
    ac.addPattern("she");
    ac.addPattern("his");
    ac.addPattern("hers");
    ac.build();
    const matches = ac.search("ushers");
    assert.ok(matches.some(m => m.pattern === "she"));
    assert.ok(matches.some(m => m.pattern === "he"));
    assert.ok(matches.some(m => m.pattern === "hers"));
  });

  it("should handle no matches", () => {
    const ac = new AhoCorasickOnline();
    ac.addPattern("xyz");
    ac.build();
    assert.deepEqual(ac.search("hello"), []);
  });

  it("should handle overlapping patterns", () => {
    const ac = new AhoCorasickOnline();
    ac.addPattern("a");
    ac.addPattern("aa");
    ac.build();
    const matches = ac.search("aaa");
    const aMatches = matches.filter(m => m.pattern === "a");
    assert.equal(aMatches.length, 3);
  });

  it("should return positions (end is exclusive)", () => {
    const ac = new AhoCorasickOnline();
    ac.addPattern("ab");
    ac.build();
    const matches = ac.search("xabxab");
    assert.equal(matches.length, 2);
    // end is exclusive: first "ab" at [1,3), second at [4,6)
    assert.equal(matches[0].end, 3);
    assert.equal(matches[1].end, 6);
  });
});
