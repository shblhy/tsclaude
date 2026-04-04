import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { TwoQCache } from "./two_q_cache.js";

describe("TwoQCache", () => {
  it("caches and retrieves values", () => {
    const cache = new TwoQCache<string, number>(8);
    cache.set("a", 1);
    cache.set("b", 2);
    assert.equal(cache.get("a"), 1);
    assert.equal(cache.get("b"), 2);
    assert.equal(cache.get("c"), undefined);
  });

  it("promotes items to main queue on re-access after eviction from in-queue", () => {
    // capacity=4, inCapacity=1 so main holds 3
    const cache = new TwoQCache<string, number>(4, 1);
    cache.set("a", 1); // in-queue: [a]
    cache.set("b", 2); // in-queue overflows, "a" -> out-ghost; in-queue: [b]
    // "a" is now in out-ghost; requesting "a" again admits to main
    cache.set("a", 1); // "a" was in out-ghost, goes to main
    assert.equal(cache.get("a"), 1); // should be in main
  });

  it("evicts from in-queue when full", () => {
    // inCapacity=1: only 1 item in the "in" queue at a time
    const cache = new TwoQCache<number, number>(4, 1);
    cache.set(1, 10); // in=[1]
    cache.set(2, 20); // in=[2], out=[1]
    cache.set(3, 30); // in=[3], out=[2,1]
    // 1,2 were evicted from in-queue to out-ghost
    assert.equal(cache.get(3), 30); // still in in-queue
    assert.equal(cache.get(1), undefined); // out-ghost, not retrievable
  });

  it("reports correct size", () => {
    const cache = new TwoQCache<string, number>(8);
    assert.equal(cache.size(), 0);
    cache.set("a", 1);
    cache.set("b", 2);
    assert.equal(cache.size(), 2);
  });

  it("handles delete", () => {
    const cache = new TwoQCache<string, number>(4);
    cache.set("a", 1);
    cache.delete("a");
    assert.equal(cache.get("a"), undefined);
  });

  it("handles has check", () => {
    const cache = new TwoQCache<string, number>(4);
    cache.set("x", 42);
    assert.equal(cache.has("x"), true);
    assert.equal(cache.has("y"), false);
  });
});
