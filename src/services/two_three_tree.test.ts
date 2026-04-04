import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { TwoThreeTree } from "./two_three_tree.js";

describe("TwoThreeTree", () => {
  it("insert and search basic values", () => {
    const t = new TwoThreeTree<number>();
    t.insert(5); t.insert(3); t.insert(7);
    assert.equal(t.search(5), true);
    assert.equal(t.search(3), true);
    assert.equal(t.search(7), true);
    assert.equal(t.search(10), false);
  });

  it("in-order traversal is sorted", () => {
    const t = new TwoThreeTree<number>();
    const vals = [5, 3, 8, 1, 4, 7, 10, 2, 6, 9];
    for (const v of vals) t.insert(v);
    const sorted = t.toSortedArray();
    assert.deepEqual(sorted, [1,2,3,4,5,6,7,8,9,10]);
  });

  it("handles duplicate inserts (no-op)", () => {
    const t = new TwoThreeTree<number>();
    t.insert(5); t.insert(5); t.insert(5);
    assert.deepEqual(t.toSortedArray(), [5]);
  });

  it("size tracks inserted elements", () => {
    const t = new TwoThreeTree<number>();
    assert.equal(t.size(), 0);
    t.insert(1); t.insert(2); t.insert(3);
    assert.equal(t.size(), 3);
  });

  it("inserts many elements in order", () => {
    const t = new TwoThreeTree<number>();
    for (let i = 1; i <= 20; i++) t.insert(i);
    const arr = t.toSortedArray();
    assert.deepEqual(arr, Array.from({length: 20}, (_, i) => i + 1));
  });

  it("inserts many elements in reverse order", () => {
    const t = new TwoThreeTree<number>();
    for (let i = 20; i >= 1; i--) t.insert(i);
    assert.deepEqual(t.toSortedArray(), Array.from({length: 20}, (_, i) => i + 1));
  });

  it("minimum and maximum work correctly", () => {
    const t = new TwoThreeTree<number>();
    for (const v of [7, 2, 15, 1, 9]) t.insert(v);
    assert.equal(t.min(), 1);
    assert.equal(t.max(), 15);
  });

  it("works with string keys", () => {
    const t = new TwoThreeTree<string>();
    t.insert("banana"); t.insert("apple"); t.insert("cherry");
    assert.deepEqual(t.toSortedArray(), ["apple", "banana", "cherry"]);
  });
});
