import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { BinaryTrie } from "./binary_trie.js";

describe("BinaryTrie", () => {
  it("should find maximum XOR with a number", () => {
    const trie = new BinaryTrie(32);
    trie.insert(3);  // 011
    trie.insert(10); // 1010
    trie.insert(5);  // 101
    // maxXOR(3=011): want opposite bits -> 10 gives XOR 9, 5 gives XOR 6
    assert.equal(trie.maxXOR(3), 9); // 3 XOR 10 = 9
  });

  it("should find minimum XOR with a number", () => {
    const trie = new BinaryTrie(32);
    trie.insert(4);
    trie.insert(7);
    trie.insert(9);
    // minXOR(5=101): 4=100 gives XOR 1, 7=111 gives XOR 2, 9=1001 gives XOR 12
    assert.equal(trie.minXOR(5), 1); // 5 XOR 4 = 1
  });

  it("should handle count of inserted elements", () => {
    const trie = new BinaryTrie(32);
    trie.insert(1);
    trie.insert(2);
    trie.insert(3);
    assert.equal(trie.size(), 3);
  });

  it("should support contains check", () => {
    const trie = new BinaryTrie(32);
    trie.insert(42);
    assert.equal(trie.contains(42), true);
    assert.equal(trie.contains(43), false);
  });

  it("should handle zero", () => {
    const trie = new BinaryTrie(32);
    trie.insert(0);
    trie.insert(1);
    assert.equal(trie.maxXOR(0), 1);
    assert.equal(trie.minXOR(0), 0);
  });
});
