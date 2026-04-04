import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { MinHeap } from "./min_heap.ts";

describe("MinHeap", () => {
  it("should always pop minimum element", () => {
    const heap = new MinHeap<number>();
    heap.push(5); heap.push(3); heap.push(7); heap.push(1);
    assert.strictEqual(heap.pop(), 1);
    assert.strictEqual(heap.pop(), 3);
    assert.strictEqual(heap.pop(), 5);
  });

  it("should peek without removing", () => {
    const heap = new MinHeap<number>();
    heap.push(4); heap.push(2);
    assert.strictEqual(heap.peek(), 2);
    assert.strictEqual(heap.size, 2);
  });

  it("should return undefined for empty heap", () => {
    const heap = new MinHeap<number>();
    assert.strictEqual(heap.pop(), undefined);
  });
});
