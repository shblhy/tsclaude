import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { WeakHeap } from "./weak_heap.js";

describe("WeakHeap", () => {
  it("builds and extracts in sorted order", () => {
    const wh = new WeakHeap([5, 2, 8, 1, 9, 3]);
    const result: number[] = [];
    while (!wh.isEmpty()) result.push(wh.extractMin());
    assert.deepEqual(result, [1, 2, 3, 5, 8, 9]);
  });

  it("insert then extract", () => {
    const wh = new WeakHeap<number>();
    wh.insert(10);
    wh.insert(3);
    wh.insert(7);
    assert.equal(wh.extractMin(), 3);
    assert.equal(wh.extractMin(), 7);
  });

  it("peekMin returns min without removal", () => {
    const wh = new WeakHeap([4, 2, 6]);
    assert.equal(wh.peekMin(), 2);
    assert.equal(wh.size, 3);
  });

  it("isEmpty and size", () => {
    const wh = new WeakHeap<number>();
    assert.equal(wh.isEmpty(), true);
    wh.insert(1);
    assert.equal(wh.isEmpty(), false);
    assert.equal(wh.size, 1);
  });

  it("single element", () => {
    const wh = new WeakHeap([42]);
    assert.equal(wh.extractMin(), 42);
    assert.equal(wh.isEmpty(), true);
  });

  it("handles duplicate keys", () => {
    const wh = new WeakHeap([3, 3, 1, 1, 2]);
    const result: number[] = [];
    while (!wh.isEmpty()) result.push(wh.extractMin());
    assert.deepEqual(result, [1, 1, 2, 3, 3]);
  });
});
