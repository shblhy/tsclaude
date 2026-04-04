import { strict as assert } from "assert";
import { test } from "node:test";
import { BinomialHeap } from "./binomial_heap.js";

test("BinomialHeap - insert and findMin", () => {
  const h = new BinomialHeap<number>();
  h.insert(5); h.insert(3); h.insert(7);
  assert.strictEqual(h.findMin(), 3);
});

test("BinomialHeap - extractMin sorted output", () => {
  const h = new BinomialHeap<number>();
  [4,2,7,1,5].forEach(x => h.insert(x));
  const out: number[] = [];
  while (h.size() > 0) out.push(h.extractMin()!);
  assert.deepStrictEqual(out, [1,2,4,5,7]);
});

test("BinomialHeap - merge", () => {
  const h1 = new BinomialHeap<number>();
  const h2 = new BinomialHeap<number>();
  h1.insert(5); h1.insert(3);
  h2.insert(1); h2.insert(8);
  h1.merge(h2);
  assert.strictEqual(h1.findMin(), 1);
  assert.strictEqual(h1.size(), 4);
});

test("BinomialHeap - size tracking", () => {
  const h = new BinomialHeap<number>();
  assert.strictEqual(h.size(), 0);
  h.insert(1); h.insert(2);
  assert.strictEqual(h.size(), 2);
});

test("BinomialHeap - single element", () => {
  const h = new BinomialHeap<number>();
  h.insert(42);
  assert.strictEqual(h.extractMin(), 42);
  assert.strictEqual(h.size(), 0);
});
