import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { RandomizedMeldableHeap } from "./randomized_meldable_heap.js";

describe("RandomizedMeldableHeap", () => {
  it("should insert and return min element", () => {
    const heap = new RandomizedMeldableHeap<number>();
    heap.insert(5);
    heap.insert(3);
    heap.insert(7);
    assert.equal(heap.min(), 3);
  });

  it("should delete min correctly", () => {
    const heap = new RandomizedMeldableHeap<number>();
    heap.insert(5);
    heap.insert(3);
    heap.insert(7);
    heap.insert(1);
    assert.equal(heap.deleteMin(), 1);
    assert.equal(heap.deleteMin(), 3);
    assert.equal(heap.deleteMin(), 5);
    assert.equal(heap.deleteMin(), 7);
  });

  it("should meld two heaps correctly", () => {
    const h1 = new RandomizedMeldableHeap<number>();
    h1.insert(4);
    h1.insert(2);

    const h2 = new RandomizedMeldableHeap<number>();
    h2.insert(3);
    h2.insert(1);

    h1.meld(h2);
    assert.equal(h1.min(), 1);
    assert.equal(h1.size(), 4);
  });

  it("should return correct size", () => {
    const heap = new RandomizedMeldableHeap<number>();
    assert.equal(heap.size(), 0);
    heap.insert(1);
    heap.insert(2);
    assert.equal(heap.size(), 2);
    heap.deleteMin();
    assert.equal(heap.size(), 1);
  });

  it("should return null for empty heap min", () => {
    const heap = new RandomizedMeldableHeap<number>();
    assert.equal(heap.min(), null);
    assert.equal(heap.deleteMin(), null);
  });

  it("should handle single element heap", () => {
    const heap = new RandomizedMeldableHeap<number>();
    heap.insert(42);
    assert.equal(heap.min(), 42);
    assert.equal(heap.deleteMin(), 42);
    assert.equal(heap.min(), null);
  });

  it("should maintain heap property after multiple operations", () => {
    const heap = new RandomizedMeldableHeap<number>();
    const values = [15, 3, 9, 1, 7, 11, 5];
    for (const v of values) heap.insert(v);
    const sorted = [...values].sort((a, b) => a - b);
    for (const expected of sorted) {
      assert.equal(heap.deleteMin(), expected);
    }
  });

  it("should meld empty heap without error", () => {
    const h1 = new RandomizedMeldableHeap<number>();
    h1.insert(5);
    const h2 = new RandomizedMeldableHeap<number>();
    h1.meld(h2);
    assert.equal(h1.size(), 1);
    assert.equal(h1.min(), 5);
  });
});
