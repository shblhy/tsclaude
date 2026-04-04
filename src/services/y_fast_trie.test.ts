import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { YFastTrie } from "./y_fast_trie.js";

describe("YFastTrie", () => {
  it("inserts and contains elements", () => {
    const trie = new YFastTrie(8);
    trie.insert(5);
    trie.insert(20);
    trie.insert(100);
    assert.equal(trie.contains(5), true);
    assert.equal(trie.contains(20), true);
    assert.equal(trie.contains(100), true);
    assert.equal(trie.contains(50), false);
  });

  it("finds successor", () => {
    const trie = new YFastTrie(8);
    trie.insert(10);
    trie.insert(50);
    trie.insert(200);
    assert.equal(trie.successor(5), 10);
    assert.equal(trie.successor(10), 50);
    assert.equal(trie.successor(100), 200);
    assert.equal(trie.successor(200), null);
  });

  it("finds predecessor", () => {
    const trie = new YFastTrie(8);
    trie.insert(10);
    trie.insert(50);
    trie.insert(200);
    assert.equal(trie.predecessor(200), 50);
    assert.equal(trie.predecessor(50), 10);
    assert.equal(trie.predecessor(15), 10);
    assert.equal(trie.predecessor(5), null);
  });

  it("deletes elements", () => {
    const trie = new YFastTrie(8);
    trie.insert(10);
    trie.insert(50);
    trie.insert(200);
    trie.delete(50);
    assert.equal(trie.contains(50), false);
    assert.equal(trie.successor(10), 200);
    assert.equal(trie.predecessor(200), 10);
  });

  it("handles many insertions", () => {
    const trie = new YFastTrie(8);
    const values = [3, 7, 15, 31, 63, 127, 200, 220, 240, 255];
    for (const v of values) trie.insert(v);
    for (const v of values) assert.equal(trie.contains(v), true);
    assert.equal(trie.successor(0), 3);
    assert.equal(trie.predecessor(256), 255);
  });
});
