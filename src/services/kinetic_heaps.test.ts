import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { KineticHeap, KineticElement } from "./kinetic_heaps.js";

describe("KineticHeap", () => {
  it("returns element with maximum value at time 0", () => {
    const heap = new KineticHeap<string>();
    // f(t) = position + velocity * t
    heap.insert("a", 5, 1);  // a: pos=5, vel=1
    heap.insert("b", 3, 3);  // b: pos=3, vel=3
    heap.insert("c", 7, 0);  // c: pos=7, vel=0
    // At t=0: a=5, b=3, c=7 => max is c
    assert.equal(heap.max(0)?.id, "c");
  });

  it("returns correct max after time advance", () => {
    const heap = new KineticHeap<string>();
    heap.insert("a", 1, 3);  // a: pos=1+3t
    heap.insert("b", 10, -1); // b: pos=10-t
    // At t=0: a=1, b=10 => b
    assert.equal(heap.max(0)?.id, "b");
    // At t=5: a=16, b=5 => a
    assert.equal(heap.max(5)?.id, "a");
  });

  it("handles single element", () => {
    const heap = new KineticHeap<number>();
    heap.insert(42, 100, -5);
    assert.equal(heap.max(0)?.id, 42);
    assert.equal(heap.max(10)?.id, 42);
  });

  it("handles deletion of max element", () => {
    const heap = new KineticHeap<string>();
    heap.insert("a", 10, 0);
    heap.insert("b", 8, 0);
    heap.insert("c", 6, 0);
    heap.deleteMax(0);
    assert.equal(heap.max(0)?.id, "b");
  });

  it("returns null for empty heap", () => {
    const heap = new KineticHeap<string>();
    assert.equal(heap.max(0), null);
  });

  it("correctly queries max at multiple times", () => {
    const heap = new KineticHeap<string>();
    heap.insert("slow", 0, 1);   // 0+t
    heap.insert("fast", 0, 5);   // 0+5t
    // At t=2: slow=2, fast=10 => fast
    assert.equal(heap.max(2)?.id, "fast");
    // At t=10: slow=10, fast=50 => fast
    assert.equal(heap.max(10)?.id, "fast");
  });
});
