import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { CacheInvalidator } from "./cache_invalidator.js";

describe("CacheInvalidator", () => {
  it("set 和 get 基本读写", () => {
    const cache = new CacheInvalidator<string>();
    cache.set("key1", "value1");
    assert.equal(cache.get("key1"), "value1");
  });

  it("未设置的 key 返回 undefined", () => {
    const cache = new CacheInvalidator<string>();
    assert.equal(cache.get("missing"), undefined);
  });

  it("TTL 过期后返回 undefined", async () => {
    const cache = new CacheInvalidator<string>();
    cache.set("k", "v", 80);
    assert.equal(cache.get("k"), "v");
    await new Promise((r) => setTimeout(r, 120));
    assert.equal(cache.get("k"), undefined);
  });

  it("TTL 未过期时正常返回", async () => {
    const cache = new CacheInvalidator<number>();
    cache.set("n", 42, 500);
    await new Promise((r) => setTimeout(r, 50));
    assert.equal(cache.get("n"), 42);
  });

  it("invalidate 手动删除 key", () => {
    const cache = new CacheInvalidator<string>();
    cache.set("a", "hello");
    cache.invalidate("a");
    assert.equal(cache.get("a"), undefined);
  });

  it("invalidateByTag 删除所有带该 tag 的 key", () => {
    const cache = new CacheInvalidator<string>();
    cache.set("a", "1", undefined, ["user"]);
    cache.set("b", "2", undefined, ["user"]);
    cache.set("c", "3", undefined, ["product"]);
    cache.invalidateByTag("user");
    assert.equal(cache.get("a"), undefined);
    assert.equal(cache.get("b"), undefined);
    assert.equal(cache.get("c"), "3");
  });

  it("has 检查 key 是否存在且未过期", async () => {
    const cache = new CacheInvalidator<string>();
    cache.set("x", "val", 80);
    assert.equal(cache.has("x"), true);
    await new Promise((r) => setTimeout(r, 120));
    assert.equal(cache.has("x"), false);
  });

  it("clear 清空所有缓存", () => {
    const cache = new CacheInvalidator<number>();
    cache.set("a", 1);
    cache.set("b", 2);
    cache.clear();
    assert.equal(cache.get("a"), undefined);
    assert.equal(cache.get("b"), undefined);
    assert.equal(cache.size(), 0);
  });

  it("size 返回有效缓存数量", async () => {
    const cache = new CacheInvalidator<string>();
    cache.set("p", "v1", 80);
    cache.set("q", "v2", 500);
    assert.equal(cache.size(), 2);
    await new Promise((r) => setTimeout(r, 120));
    assert.equal(cache.size(), 1);
  });

  it("set 重复 key 更新值和 TTL", () => {
    const cache = new CacheInvalidator<string>();
    cache.set("dup", "first");
    cache.set("dup", "second");
    assert.equal(cache.get("dup"), "second");
  });
});
