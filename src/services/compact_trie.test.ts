import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { CompactTrie } from "./compact_trie.js";

describe("CompactTrie", () => {
  it("should insert and search words", () => {
    const t = new CompactTrie();
    t.insert("apple");
    t.insert("app");
    assert.equal(t.search("apple"), true);
    assert.equal(t.search("app"), true);
    assert.equal(t.search("ap"), false);
  });

  it("should find words with prefix", () => {
    const t = new CompactTrie();
    ["apple","apply","application","apt"].forEach(w => t.insert(w));
    const words = t.startsWith("app");
    assert.ok(words.includes("apple"));
    assert.ok(words.includes("apply"));
    assert.ok(words.includes("application"));
    assert.ok(!words.includes("apt"));
  });

  it("should handle empty string", () => {
    const t = new CompactTrie();
    t.insert("");
    assert.equal(t.search(""), true);
  });

  it("should handle delete", () => {
    const t = new CompactTrie();
    t.insert("hello");
    t.insert("help");
    t.delete("hello");
    assert.equal(t.search("hello"), false);
    assert.equal(t.search("help"), true);
  });
});
