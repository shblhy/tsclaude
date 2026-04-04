import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { BloomFilter } from "./bloom_filter.ts";

describe("BloomFilter", () => {
  it("should add and check membership", () => {
    const filter = new BloomFilter(1000, 3);
    filter.add("hello");
    assert.strictEqual(filter.mightContain("hello"), true);
  });

  it("should return false for items not added", () => {
    const filter = new BloomFilter(1000, 3);
    filter.add("hello");
    assert.strictEqual(filter.mightContain("world"), false);
  });

  it("should handle multiple items", () => {
    const filter = new BloomFilter(1000, 3);
    filter.add("a");
    filter.add("b");
    filter.add("c");
    assert.strictEqual(filter.mightContain("a"), true);
    assert.strictEqual(filter.mightContain("b"), true);
    assert.strictEqual(filter.mightContain("c"), true);
  });

  it("should report estimated false positive rate", () => {
    const filter = new BloomFilter(100, 3);
    for (let i = 0; i < 10; i++) filter.add(`item${i}`);
    const rate = filter.estimatedFalsePositiveRate(10);
    assert.ok(rate >= 0 && rate <= 1);
  });
});
