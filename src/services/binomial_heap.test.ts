import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { BinomialHeap } from './binomial_heap.js';

describe('BinomialHeap', () => {
  it('insert and findMin', () => {
    const h = new BinomialHeap();
    h.insert(10);
    h.insert(3);
    h.insert(7);
    assert.equal(h.findMin(), 3);
  });

  it('deleteMin extracts minimum', () => {
    const h = new BinomialHeap();
    h.insert(10);
    h.insert(3);
    h.insert(7);
    assert.equal(h.deleteMin(), 3);
    assert.equal(h.findMin(), 7);
  });

  it('merge two heaps', () => {
    const h1 = new BinomialHeap();
    h1.insert(1);
    h1.insert(5);
    const h2 = new BinomialHeap();
    h2.insert(3);
    h2.insert(2);
    h1.merge(h2);
    assert.equal(h1.size(), 4);
    assert.equal(h1.findMin(), 1);
  });

  it('empty heap returns null', () => {
    const h = new BinomialHeap();
    assert.equal(h.findMin(), null);
    assert.equal(h.deleteMin(), null);
  });

  it('heap sort produces sorted output', () => {
    const h = new BinomialHeap();
    [4, 2, 7, 1, 8, 3].forEach(x => h.insert(x));
    const result: number[] = [];
    while (h.size() > 0) result.push(h.deleteMin()!);
    assert.deepEqual(result, [1, 2, 3, 4, 7, 8]);
  });
});
