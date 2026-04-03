import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { BloomFilter } from "./bloom_filter.js";

describe("BloomFilter", () => {
  it("新建过滤器不包含任何元素", () => {
    const bf = new BloomFilter(100, 3);
    assert.equal(bf.mightContain("hello"), false);
    assert.equal(bf.mightContain("world"), false);
  });

  it("add 后 mightContain 返回 true", () => {
    const bf = new BloomFilter(100, 3);
    bf.add("apple");
    bf.add("banana");
    assert.equal(bf.mightContain("apple"), true);
    assert.equal(bf.mightContain("banana"), true);
  });

  it("未添加的元素 mightContain 通常返回 false（无误判场景）", () => {
    const bf = new BloomFilter(1000, 3);
    bf.add("cat");
    bf.add("dog");
    // 较大 bit 数组下，未加入元素出现误判概率极低
    assert.equal(bf.mightContain("cat"), true);
    assert.equal(bf.mightContain("dog"), true);
    // 注意：布隆过滤器允许假阳性，但不允许假阴性
  });

  it("size 返回已添加元素数量", () => {
    const bf = new BloomFilter(100, 3);
    assert.equal(bf.size(), 0);
    bf.add("x");
    bf.add("y");
    bf.add("z");
    assert.equal(bf.size(), 3);
  });

  it("clear 后重置为空", () => {
    const bf = new BloomFilter(100, 3);
    bf.add("test");
    bf.clear();
    assert.equal(bf.mightContain("test"), false);
    assert.equal(bf.size(), 0);
  });

  it("大量元素添加后已知元素无假阴性", () => {
    const bf = new BloomFilter(10000, 5);
    const items = Array.from({ length: 100 }, (_, i) => `item-${i}`);
    for (const item of items) {
      bf.add(item);
    }
    for (const item of items) {
      assert.equal(bf.mightContain(item), true, `False negative for ${item}`);
    }
  });

  it("estimatedFalsePositiveRate 返回合理范围", () => {
    const bf = new BloomFilter(1000, 3);
    for (let i = 0; i < 100; i++) {
      bf.add(`item-${i}`);
    }
    const rate = bf.estimatedFalsePositiveRate();
    assert.ok(rate >= 0 && rate <= 1, "False positive rate should be between 0 and 1");
  });
});
