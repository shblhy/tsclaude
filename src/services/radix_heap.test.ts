import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { RadixHeap } from "./radix_heap.js";

describe("RadixHeap", () => {
  it("starts empty", () => {
    const heap = new RadixHeap();
    assert.equal(heap.size, 0);
    assert.equal(heap.isEmpty(), true);
  });

  it("inserts and extracts minimum", () => {
    const heap = new RadixHeap();
    heap.push(5);
    heap.push(3);
    heap.push(8);
    assert.equal(heap.extractMin(), 3);
    assert.equal(heap.extractMin(), 5);
    assert.equal(heap.extractMin(), 8);
  });

  it("extracts in sorted order", () => {
    const heap = new RadixHeap();
    const values = [10, 3, 7, 1, 9, 4, 6, 2, 8, 5];
    for (const v of values) heap.push(v);
    const sorted: number[] = [];
    while (!heap.isEmpty()) sorted.push(heap.extractMin()!);
    assert.deepEqual(sorted, [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
  });

  it("handles single element", () => {
    const heap = new RadixHeap();
    heap.push(42);
    assert.equal(heap.size, 1);
    assert.equal(heap.extractMin(), 42);
    assert.equal(heap.isEmpty(), true);
  });

  it("returns null on empty extract", () => {
    const heap = new RadixHeap();
    assert.equal(heap.extractMin(), null);
  });

  it("peeks at minimum without removing", () => {
    const heap = new RadixHeap();
    heap.push(7);
    heap.push(2);
    heap.push(9);
    assert.equal(heap.peekMin(), 2);
    assert.equal(heap.size, 3);
  });

  it("handles zero and large values", () => {
    const heap = new RadixHeap();
    heap.push(0);
    heap.push(1000000);
    heap.push(500);
    assert.equal(heap.extractMin(), 0);
    assert.equal(heap.extractMin(), 500);
    assert.equal(heap.extractMin(), 1000000);
  });

  it("enforces monotone constraint (last extracted <= new push)", () => {
    const heap = new RadixHeap();
    heap.push(5);
    heap.push(10);
    heap.push(3);
    // monotone constraint: new pushes >= last extracted value
    const min1 = heap.extractMin();
    assert.equal(min1, 3);
    // After extracting 3, we can push >= 3
    heap.push(6);
    assert.equal(heap.extractMin(), 5);
  });
});
