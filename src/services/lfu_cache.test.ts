import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { LFUCache } from "./lfu_cache.js";

describe("LFUCache", () => {
  it("basic get and put", () => {
    const cache = new LFUCache<string, number>(2);
    cache.put("a", 1);
    cache.put("b", 2);
    assert.equal(cache.get("a"), 1);
    assert.equal(cache.get("b"), 2);
    assert.equal(cache.get("c"), undefined);
  });

  it("evicts least frequently used when capacity exceeded", () => {
    const cache = new LFUCache<string, number>(2);
    cache.put("a", 1);
    cache.put("b", 2);
    cache.get("a"); // a: freq=2, b: freq=1
    cache.put("c", 3); // evicts b (freq=1)
    assert.equal(cache.get("b"), undefined);
    assert.equal(cache.get("a"), 1);
    assert.equal(cache.get("c"), 3);
  });

  it("updates value on put with existing key", () => {
    const cache = new LFUCache<string, number>(2);
    cache.put("a", 1);
    cache.put("a", 10);
    assert.equal(cache.get("a"), 10);
  });

  it("evicts least recently used among same-frequency items", () => {
    const cache = new LFUCache<number, number>(2);
    cache.put(1, 1);
    cache.put(2, 2);
    // both freq=1; put new key evicts LRU among freq=1 (key 1 inserted first)
    cache.put(3, 3);
    assert.equal(cache.get(1), undefined);
    assert.equal(cache.get(2), 2);
    assert.equal(cache.get(3), 3);
  });

  it("capacity 1 always evicts on new put", () => {
    const cache = new LFUCache<number, number>(1);
    cache.put(1, 1);
    cache.put(2, 2);
    assert.equal(cache.get(1), undefined);
    assert.equal(cache.get(2), 2);
  });

  it("size reports correctly", () => {
    const cache = new LFUCache<string, number>(3);
    assert.equal(cache.size, 0);
    cache.put("a", 1);
    assert.equal(cache.size, 1);
    cache.put("b", 2);
    cache.put("c", 3);
    assert.equal(cache.size, 3);
    cache.put("d", 4); // evicts one
    assert.equal(cache.size, 3);
  });
});
