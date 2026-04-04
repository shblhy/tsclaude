import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { DAryHeap } from './d_ary_heap.js';

describe('DAryHeap', () => {
  it('should work as binary min-heap (d=2)', () => {
    const heap = new DAryHeap<number>(2, (a, b) => a - b);
    heap.insert(5);
    heap.insert(3);
    heap.insert(7);
    heap.insert(1);
    assert.equal(heap.extractMin(), 1);
    assert.equal(heap.extractMin(), 3);
  });

  it('should work as 4-ary heap', () => {
    const heap = new DAryHeap<number>(4, (a, b) => a - b);
    const values = [8, 4, 2, 6, 1, 9, 3, 5, 7];
    for (const v of values) heap.insert(v);
    const sorted: number[] = [];
    while (heap.size() > 0) sorted.push(heap.extractMin()!);
    assert.deepEqual(sorted, [1, 2, 3, 4, 5, 6, 7, 8, 9]);
  });

  it('should return peek without removal', () => {
    const heap = new DAryHeap<number>(3, (a, b) => a - b);
    heap.insert(10);
    heap.insert(2);
    heap.insert(7);
    assert.equal(heap.peek(), 2);
    assert.equal(heap.size(), 3);
  });

  it('should handle empty heap', () => {
    const heap = new DAryHeap<number>(2, (a, b) => a - b);
    assert.equal(heap.extractMin(), undefined);
    assert.equal(heap.peek(), undefined);
    assert.equal(heap.size(), 0);
  });

  it('should support max-heap', () => {
    const heap = new DAryHeap<number>(3, (a, b) => b - a);
    heap.insert(5);
    heap.insert(1);
    heap.insert(9);
    assert.equal(heap.extractMin(), 9);
  });

  it('should work as 8-ary heap with many elements', () => {
    const heap = new DAryHeap<number>(8, (a, b) => a - b);
    for (let i = 100; i >= 1; i--) heap.insert(i);
    assert.equal(heap.extractMin(), 1);
    assert.equal(heap.extractMin(), 2);
    assert.equal(heap.size(), 98);
  });
});
