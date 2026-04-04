import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { XFastTrie } from "./x_fast_trie.js";

describe("XFastTrie", () => {
  it("inserts and finds elements", () => {
    const trie = new XFastTrie(4); // 4-bit universe
    trie.insert(3);
    trie.insert(7);
    trie.insert(12);
    assert.equal(trie.contains(3), true);
    assert.equal(trie.contains(7), true);
    assert.equal(trie.contains(12), true);
    assert.equal(trie.contains(5), false);
  });

  it("finds successor", () => {
    const trie = new XFastTrie(4);
    trie.insert(2);
    trie.insert(5);
    trie.insert(10);
    assert.equal(trie.successor(1), 2);
    assert.equal(trie.successor(3), 5);
    assert.equal(trie.successor(6), 10);
    assert.equal(trie.successor(11), null);
  });

  it("finds predecessor", () => {
    const trie = new XFastTrie(4);
    trie.insert(2);
    trie.insert(5);
    trie.insert(10);
    assert.equal(trie.predecessor(3), 2);
    assert.equal(trie.predecessor(7), 5);
    assert.equal(trie.predecessor(15), 10);
    assert.equal(trie.predecessor(1), null);
  });

  it("deletes elements", () => {
    const trie = new XFastTrie(4);
    trie.insert(5);
    trie.insert(10);
    trie.delete(5);
    assert.equal(trie.contains(5), false);
    assert.equal(trie.contains(10), true);
    assert.equal(trie.successor(3), 10);
  });

  it("handles min and max", () => {
    const trie = new XFastTrie(4);
    assert.equal(trie.min(), null);
    assert.equal(trie.max(), null);
    trie.insert(7);
    trie.insert(2);
    trie.insert(14);
    assert.equal(trie.min(), 2);
    assert.equal(trie.max(), 14);
  });
});
