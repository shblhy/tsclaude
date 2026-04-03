import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { PairingHeap } from "./pairing_heap.js";

describe("PairingHeap", () => {
  it("should insert and find min", () => {
    const heap = new PairingHeap<number>();
    heap.insert(5);
    heap.insert(3);
    heap.insert(7);
    assert.equal(heap.findMin(), 3);
  });

  it("should deleteMin and return sorted values", () => {
    const heap = new PairingHeap<number>();
    [4, 1, 7, 2, 8, 3].forEach(n => heap.insert(n));
    const result: number[] = [];
    while (!heap.isEmpty()) result.push(heap.deleteMin()!);
    assert.deepEqual(result, [1, 2, 3, 4, 7, 8]);
  });

  it("should merge two heaps", () => {
    const h1 = new PairingHeap<number>();
    const h2 = new PairingHeap<number>();
    h1.insert(3);
    h1.insert(7);
    h2.insert(1);
    h2.insert(5);
    h1.merge(h2);
    assert.equal(h1.findMin(), 1);
    assert.equal(h1.size(), 4);
  });

  it("should report empty", () => {
    const heap = new PairingHeap<number>();
    assert.equal(heap.isEmpty(), true);
    heap.insert(1);
    assert.equal(heap.isEmpty(), false);
    heap.deleteMin();
    assert.equal(heap.isEmpty(), true);
  });

  it("should track size", () => {
    const heap = new PairingHeap<number>();
    assert.equal(heap.size(), 0);
    heap.insert(1);
    heap.insert(2);
    assert.equal(heap.size(), 2);
    heap.deleteMin();
    assert.equal(heap.size(), 1);
  });

  it("should handle single element", () => {
    const heap = new PairingHeap<number>();
    heap.insert(42);
    assert.equal(heap.findMin(), 42);
    assert.equal(heap.deleteMin(), 42);
    assert.equal(heap.isEmpty(), true);
  });
});
