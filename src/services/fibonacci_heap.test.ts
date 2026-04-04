import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { FibonacciHeap } from './fibonacci_heap.js';

describe('FibonacciHeap', () => {
  it('insert and findMin', () => {
    const h = new FibonacciHeap();
    h.insert(5);
    h.insert(2);
    h.insert(8);
    assert.equal(h.findMin(), 2);
  });

  it('deleteMin removes minimum and consolidates', () => {
    const h = new FibonacciHeap();
    h.insert(3);
    h.insert(1);
    h.insert(7);
    assert.equal(h.deleteMin(), 1);
    assert.equal(h.findMin(), 3);
  });

  it('merge two heaps keeps minimum', () => {
    const h1 = new FibonacciHeap();
    h1.insert(5);
    h1.insert(8);
    const h2 = new FibonacciHeap();
    h2.insert(2);
    h2.insert(9);
    h1.merge(h2);
    assert.equal(h1.size(), 4);
    assert.equal(h1.findMin(), 2);
  });

  it('returns null for empty heap', () => {
    const h = new FibonacciHeap();
    assert.equal(h.findMin(), null);
    assert.equal(h.deleteMin(), null);
  });

  it('heap sort produces sorted output', () => {
    const h = new FibonacciHeap();
    [6, 2, 9, 1, 5, 3].forEach(x => h.insert(x));
    const result: number[] = [];
    while (h.size() > 0) result.push(h.deleteMin()!);
    assert.deepEqual(result, [1, 2, 3, 5, 6, 9]);
  });
});
