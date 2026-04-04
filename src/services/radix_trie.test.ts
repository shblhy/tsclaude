import { test } from "node:test";
import assert from "node:assert/strict";
import { RadixTrie } from "./radix_trie.js";

test("insert and lookup values", () => {
  const t = new RadixTrie<number>();
  t.insert("foo", 1);
  t.insert("foobar", 2);
  t.insert("baz", 3);
  assert.equal(t.get("foo"), 1);
  assert.equal(t.get("foobar"), 2);
  assert.equal(t.get("baz"), 3);
  assert.equal(t.get("bar"), undefined);
});

test("prefix query returns all descendants", () => {
  const t = new RadixTrie<string>();
  t.insert("apple", "A");
  t.insert("application", "B");
  t.insert("apply", "C");
  t.insert("banana", "D");
  const results = t.withPrefix("app").sort();
  assert.deepEqual(results, ["A", "B", "C"]);
});

test("empty trie", () => {
  const t = new RadixTrie<number>();
  assert.equal(t.get("x"), undefined);
  assert.deepEqual(t.withPrefix("x"), []);
});
