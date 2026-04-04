import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { BPlusTree } from "./b_plus_tree.js";

describe("BPlusTree", () => {
  it("inserts and searches keys", () => {
    const tree = new BPlusTree<number, string>(4);
    tree.insert(1, "one");
    tree.insert(2, "two");
    tree.insert(3, "three");
    assert.equal(tree.search(1), "one");
    assert.equal(tree.search(2), "two");
    assert.equal(tree.search(3), "three");
    assert.equal(tree.search(99), undefined);
  });

  it("handles many inserts triggering splits", () => {
    const tree = new BPlusTree<number, number>(4);
    for (let i = 1; i <= 20; i++) tree.insert(i, i * 10);
    for (let i = 1; i <= 20; i++) {
      assert.equal(tree.search(i), i * 10);
    }
  });

  it("range query returns sorted key-value pairs", () => {
    const tree = new BPlusTree<number, string>(4);
    tree.insert(5, "five");
    tree.insert(2, "two");
    tree.insert(8, "eight");
    tree.insert(1, "one");
    tree.insert(7, "seven");
    const result = tree.range(2, 7);
    assert.deepEqual(result.map(r => r.key), [2, 5, 7]);
  });

  it("overwrites existing key", () => {
    const tree = new BPlusTree<number, string>(4);
    tree.insert(1, "old");
    tree.insert(1, "new");
    assert.equal(tree.search(1), "new");
  });

  it("returns all keys in sorted order via range", () => {
    const tree = new BPlusTree<number, number>(3);
    const keys = [10, 4, 7, 1, 9, 3, 6];
    keys.forEach(k => tree.insert(k, k));
    const all = tree.range(1, 10);
    const sorted = [...keys].sort((a, b) => a - b);
    assert.deepEqual(all.map(r => r.key), sorted);
  });
});
