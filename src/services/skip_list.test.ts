import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { SkipList } from "./skip_list.ts";

describe("SkipList", () => {
  it("should insert and search elements", () => {
    const list = new SkipList<number>();
    list.insert(3);
    list.insert(1);
    list.insert(2);
    assert.strictEqual(list.search(2), true);
    assert.strictEqual(list.search(4), false);
  });

  it("should delete elements", () => {
    const list = new SkipList<number>();
    list.insert(5);
    list.delete(5);
    assert.strictEqual(list.search(5), false);
  });

  it("should return sorted elements", () => {
    const list = new SkipList<number>();
    list.insert(3); list.insert(1); list.insert(2);
    assert.deepStrictEqual(list.toArray(), [1, 2, 3]);
  });
});
