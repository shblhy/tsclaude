import { strict as assert } from "assert";
import { test } from "node:test";
import { FibonacciHeap } from "./fibonacci_heap.js";

test("FibonacciHeap - insert and findMin", () => {
  const h = new FibonacciHeap<number>();
  h.insert(5); h.insert(3); h.insert(7);
  assert.strictEqual(h.findMin(), 3);
});

test("FibonacciHeap - extractMin", () => {
  const h = new FibonacciHeap<number>();
  h.insert(5); h.insert(3); h.insert(7);
  assert.strictEqual(h.extractMin(), 3);
  assert.strictEqual(h.extractMin(), 5);
  assert.strictEqual(h.extractMin(), 7);
});

test("FibonacciHeap - merge two heaps", () => {
  const h1 = new FibonacciHeap<number>();
  const h2 = new FibonacciHeap<number>();
  h1.insert(3); h1.insert(7);
  h2.insert(1); h2.insert(5);
  h1.merge(h2);
  assert.strictEqual(h1.findMin(), 1);
  assert.strictEqual(h1.size(), 4);
});

test("FibonacciHeap - size tracking", () => {
  const h = new FibonacciHeap<number>();
  assert.strictEqual(h.size(), 0);
  h.insert(1); h.insert(2);
  assert.strictEqual(h.size(), 2);
  h.extractMin();
  assert.strictEqual(h.size(), 1);
});

test("FibonacciHeap - empty extractMin returns null", () => {
  const h = new FibonacciHeap<number>();
  assert.strictEqual(h.extractMin(), null);
});
