import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { CuckooHashTable } from "./cuckoo_hashing.js";

describe("CuckooHashTable", () => {
  it("inserts and looks up keys", () => {
    const ht = new CuckooHashTable<string, number>();
    ht.set("a", 1);
    ht.set("b", 2);
    assert.equal(ht.get("a"), 1);
    assert.equal(ht.get("b"), 2);
    assert.equal(ht.get("c"), undefined);
  });

  it("updates existing key", () => {
    const ht = new CuckooHashTable<string, number>();
    ht.set("x", 10);
    ht.set("x", 20);
    assert.equal(ht.get("x"), 20);
  });

  it("deletes keys", () => {
    const ht = new CuckooHashTable<string, number>();
    ht.set("k", 42);
    assert.equal(ht.delete("k"), true);
    assert.equal(ht.get("k"), undefined);
    assert.equal(ht.delete("k"), false);
  });

  it("has returns correct membership", () => {
    const ht = new CuckooHashTable<string, number>();
    ht.set("m", 7);
    assert.equal(ht.has("m"), true);
    assert.equal(ht.has("n"), false);
  });

  it("handles many inserts with rehash", () => {
    const ht = new CuckooHashTable<number, number>(8);
    for (let i = 0; i < 50; i++) ht.set(i, i * 2);
    for (let i = 0; i < 50; i++) assert.equal(ht.get(i), i * 2);
  });

  it("size tracks count correctly", () => {
    const ht = new CuckooHashTable<string, number>();
    ht.set("a", 1);
    ht.set("b", 2);
    ht.set("a", 3);
    assert.equal(ht.size, 2);
    ht.delete("b");
    assert.equal(ht.size, 1);
  });
});
