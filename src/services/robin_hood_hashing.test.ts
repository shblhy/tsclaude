import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { RobinHoodHashMap } from "./robin_hood_hashing.js";

describe("RobinHoodHashMap", () => {
  it("set and get basic operations", () => {
    const m = new RobinHoodHashMap<string, number>();
    m.set("hello", 1);
    m.set("world", 2);
    assert.equal(m.get("hello"), 1);
    assert.equal(m.get("world"), 2);
    assert.equal(m.get("missing"), undefined);
  });

  it("update existing key", () => {
    const m = new RobinHoodHashMap<string, number>();
    m.set("k", 10);
    m.set("k", 20);
    assert.equal(m.get("k"), 20);
    assert.equal(m.size, 1);
  });

  it("delete operation", () => {
    const m = new RobinHoodHashMap<string, number>();
    m.set("a", 1);
    m.set("b", 2);
    assert.equal(m.delete("a"), true);
    assert.equal(m.get("a"), undefined);
    assert.equal(m.delete("a"), false);
    assert.equal(m.get("b"), 2);
  });

  it("has membership test", () => {
    const m = new RobinHoodHashMap<number, string>();
    m.set(42, "answer");
    assert.equal(m.has(42), true);
    assert.equal(m.has(0), false);
  });

  it("handles large number of inserts", () => {
    const m = new RobinHoodHashMap<number, number>(8);
    for (let i = 0; i < 100; i++) m.set(i, i * 3);
    for (let i = 0; i < 100; i++) assert.equal(m.get(i), i * 3);
  });

  it("size decrements on delete", () => {
    const m = new RobinHoodHashMap<string, number>();
    m.set("x", 1); m.set("y", 2); m.set("z", 3);
    assert.equal(m.size, 3);
    m.delete("y");
    assert.equal(m.size, 2);
  });
});
