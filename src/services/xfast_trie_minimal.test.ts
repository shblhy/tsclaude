import { test } from "node:test";
import assert from "node:assert/strict";
import { XFastTrieMinimal } from "./xfast_trie_minimal.js";

test("insert and contains", () => {
  const t = new XFastTrieMinimal(8); // universe [0,7]
  t.insert(3);
  t.insert(7);
  t.insert(1);
  assert.equal(t.contains(3), true);
  assert.equal(t.contains(7), true);
  assert.equal(t.contains(1), true);
  assert.equal(t.contains(5), false);
});

test("predecessor and successor", () => {
  const t = new XFastTrieMinimal(16);
  t.insert(2); t.insert(5); t.insert(11);
  assert.equal(t.successor(3), 5);
  assert.equal(t.predecessor(10), 5);
  assert.equal(t.successor(11), null);
  assert.equal(t.predecessor(2), null);
});

test("delete", () => {
  const t = new XFastTrieMinimal(16);
  t.insert(4); t.insert(8);
  t.delete(4);
  assert.equal(t.contains(4), false);
  assert.equal(t.contains(8), true);
});
