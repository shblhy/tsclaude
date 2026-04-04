import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { MinMaxHeap } from './min_max_heap.js';

describe('MinMaxHeap', () => {
  it('should find min and max', () => {
    const h = new MinMaxHeap<number>();
    h.insert(5);
    h.insert(3);
    h.insert(7);
    h.insert(1);
    h.insert(9);
    assert.equal(h.findMin(), 1);
    assert.equal(h.findMax(), 9);
  });

  it('should extract min correctly', () => {
    const h = new MinMaxHeap<number>();
    h.insert(4);
    h.insert(2);
    h.insert(8);
    assert.equal(h.extractMin(), 2);
    assert.equal(h.extractMin(), 4);
    assert.equal(h.extractMin(), 8);
  });

  it('should extract max correctly', () => {
    const h = new MinMaxHeap<number>();
    h.insert(4);
    h.insert(2);
    h.insert(8);
    assert.equal(h.extractMax(), 8);
    assert.equal(h.extractMax(), 4);
    assert.equal(h.extractMax(), 2);
  });

  it('should handle single element', () => {
    const h = new MinMaxHeap<number>();
    h.insert(42);
    assert.equal(h.findMin(), 42);
    assert.equal(h.findMax(), 42);
    assert.equal(h.extractMin(), 42);
    assert.equal(h.size(), 0);
  });

  it('should return undefined on empty heap', () => {
    const h = new MinMaxHeap<number>();
    assert.equal(h.findMin(), undefined);
    assert.equal(h.findMax(), undefined);
    assert.equal(h.extractMin(), undefined);
    assert.equal(h.extractMax(), undefined);
  });

  it('should maintain correct min/max after interleaved operations', () => {
    const h = new MinMaxHeap<number>();
    for (const v of [10, 5, 15, 3, 8, 20, 1]) h.insert(v);
    assert.equal(h.extractMax(), 20);
    assert.equal(h.extractMin(), 1);
    assert.equal(h.findMin(), 3);
    assert.equal(h.findMax(), 15);
  });
});
