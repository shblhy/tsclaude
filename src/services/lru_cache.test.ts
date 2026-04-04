import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { LRUCache } from "./lru_cache.ts";

describe("LRUCache", () => {
  it("should store and retrieve values", () => {
    const cache = new LRUCache<string, number>(3);
    cache.set("a", 1);
    assert.strictEqual(cache.get("a"), 1);
  });

  it("should evict least recently used", () => {
    const cache = new LRUCache<string, number>(2);
    cache.set("a", 1);
    cache.set("b", 2);
    cache.set("c", 3);
    assert.strictEqual(cache.has("a"), false);
    assert.strictEqual(cache.has("c"), true);
  });

  it("should update recency on get", () => {
    const cache = new LRUCache<string, number>(2);
    cache.set("a", 1);
    cache.set("b", 2);
    cache.get("a");
    cache.set("c", 3);
    assert.strictEqual(cache.has("a"), true);
    assert.strictEqual(cache.has("b"), false);
  });

  it("should report correct size", () => {
    const cache = new LRUCache<string, number>(5);
    cache.set("x", 10);
    cache.set("y", 20);
    assert.strictEqual(cache.size, 2);
  });
});
