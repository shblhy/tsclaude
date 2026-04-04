import { test } from "node:test";
import assert from "node:assert/strict";
import { PatriciaTrie } from "./patricia_trie.js";

test("insert and search", () => {
  const t = new PatriciaTrie();
  t.insert("hello");
  t.insert("help");
  t.insert("world");
  assert.equal(t.search("hello"), true);
  assert.equal(t.search("help"), true);
  assert.equal(t.search("world"), true);
  assert.equal(t.search("hel"), false);
  assert.equal(t.search("xyz"), false);
});

test("startsWith prefix", () => {
  const t = new PatriciaTrie();
  t.insert("apple");
  t.insert("application");
  t.insert("banana");
  assert.equal(t.startsWith("app"), true);
  assert.equal(t.startsWith("ban"), true);
  assert.equal(t.startsWith("xyz"), false);
});

test("delete", () => {
  const t = new PatriciaTrie();
  t.insert("test");
  t.insert("testing");
  assert.equal(t.search("test"), true);
  t.delete("test");
  assert.equal(t.search("test"), false);
  assert.equal(t.search("testing"), true);
});
