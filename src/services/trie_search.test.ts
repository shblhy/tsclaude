import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { TrieSearch } from "./trie_search.js";

describe("TrieSearch", () => {
  it("空 trie 不包含任何词", () => {
    const trie = new TrieSearch();
    assert.equal(trie.contains("hello"), false);
  });

  it("insert 后 contains 返回 true", () => {
    const trie = new TrieSearch();
    trie.insert("hello");
    trie.insert("world");
    assert.equal(trie.contains("hello"), true);
    assert.equal(trie.contains("world"), true);
    assert.equal(trie.contains("hell"), false);
  });

  it("startsWith 判断前缀存在", () => {
    const trie = new TrieSearch();
    trie.insert("apple");
    trie.insert("application");
    assert.equal(trie.startsWith("app"), true);
    assert.equal(trie.startsWith("appl"), true);
    assert.equal(trie.startsWith("apple"), true);
    assert.equal(trie.startsWith("ap"), true);
    assert.equal(trie.startsWith("ban"), false);
  });

  it("autocomplete 返回所有以给定前缀开头的词", () => {
    const trie = new TrieSearch();
    trie.insert("apple");
    trie.insert("application");
    trie.insert("apply");
    trie.insert("banana");
    const results = trie.autocomplete("app");
    assert.deepEqual(results.sort(), ["apple", "application", "apply"]);
  });

  it("autocomplete 前缀不存在时返回空数组", () => {
    const trie = new TrieSearch();
    trie.insert("cat");
    const results = trie.autocomplete("dog");
    assert.deepEqual(results, []);
  });

  it("size 返回已插入词数量", () => {
    const trie = new TrieSearch();
    assert.equal(trie.size(), 0);
    trie.insert("a");
    trie.insert("b");
    trie.insert("c");
    assert.equal(trie.size(), 3);
    trie.insert("a"); // 重复插入不增加
    assert.equal(trie.size(), 3);
  });

  it("delete 删除已存在的词", () => {
    const trie = new TrieSearch();
    trie.insert("hello");
    trie.insert("hell");
    assert.equal(trie.delete("hello"), true);
    assert.equal(trie.contains("hello"), false);
    assert.equal(trie.contains("hell"), true);
  });

  it("delete 不存在的词返回 false", () => {
    const trie = new TrieSearch();
    trie.insert("hello");
    assert.equal(trie.delete("world"), false);
  });

  it("autocomplete 限制 maxResults", () => {
    const trie = new TrieSearch();
    for (let i = 0; i < 10; i++) {
      trie.insert(`item${i}`);
    }
    const results = trie.autocomplete("item", 3);
    assert.equal(results.length, 3);
  });
});
