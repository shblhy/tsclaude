import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { SkewHeap } from './skew_heap.js';

describe('SkewHeap', () => {
  it('should insert and find minimum', () => {
    const heap = new SkewHeap<number>((a, b) => a - b);
    heap.insert(5);
    heap.insert(3);
    heap.insert(7);
    assert.equal(heap.findMin(), 3);
  });

  it('should extract minimum in order', () => {
    const heap = new SkewHeap<number>((a, b) => a - b);
    heap.insert(5);
    heap.insert(3);
    heap.insert(7);
    heap.insert(1);
    assert.equal(heap.extractMin(), 1);
    assert.equal(heap.extractMin(), 3);
    assert.equal(heap.extractMin(), 5);
    assert.equal(heap.extractMin(), 7);
  });

  it('should report size correctly', () => {
    const heap = new SkewHeap<number>((a, b) => a - b);
    assert.equal(heap.size(), 0);
    heap.insert(1);
    heap.insert(2);
    assert.equal(heap.size(), 2);
    heap.extractMin();
    assert.equal(heap.size(), 1);
  });

  it('should merge two heaps', () => {
    const h1 = new SkewHeap<number>((a, b) => a - b);
    h1.insert(3);
    h1.insert(7);
    const h2 = new SkewHeap<number>((a, b) => a - b);
    h2.insert(2);
    h2.insert(5);
    h1.merge(h2);
    assert.equal(h1.extractMin(), 2);
    assert.equal(h1.extractMin(), 3);
    assert.equal(h1.size(), 2);
  });

  it('should return undefined on empty heap extractMin', () => {
    const heap = new SkewHeap<number>((a, b) => a - b);
    assert.equal(heap.extractMin(), undefined);
  });

  it('should support max-heap with reversed comparator', () => {
    const heap = new SkewHeap<number>((a, b) => b - a);
    heap.insert(5);
    heap.insert(3);
    heap.insert(7);
    assert.equal(heap.findMin(), 7);
    assert.equal(heap.extractMin(), 7);
  });
});
