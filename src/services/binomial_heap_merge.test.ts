import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { BinomialHeapMerge } from './binomial_heap_merge.js';

describe('BinomialHeapMerge', () => {
  it('insert and findMin', () => {
    const h = new BinomialHeapMerge<string>();
    h.insert(3, 'c');
    h.insert(1, 'a');
    h.insert(2, 'b');
    const min = h.findMin();
    assert.equal(min?.key, 1);
    assert.equal(min?.value, 'a');
  });

  it('extractMin removes minimum', () => {
    const h = new BinomialHeapMerge<number>();
    h.insert(5, 5);
    h.insert(1, 1);
    h.insert(3, 3);
    assert.equal(h.extractMin()?.key, 1);
    assert.equal(h.findMin()?.key, 3);
    assert.equal(h.size, 2);
  });

  it('heap sort produces sorted order', () => {
    const h = new BinomialHeapMerge<number>();
    const values = [4, 2, 7, 1, 9, 3];
    for (const v of values) h.insert(v, v);
    const sorted: number[] = [];
    while (!h.empty) sorted.push(h.extractMin()!.key);
    assert.deepEqual(sorted, [1, 2, 3, 4, 7, 9]);
  });

  it('merge combines two heaps in O(log n)', () => {
    const h1 = new BinomialHeapMerge<number>();
    const h2 = new BinomialHeapMerge<number>();
    for (const k of [5, 3, 8]) h1.insert(k, k);
    for (const k of [2, 7, 1]) h2.insert(k, k);
    h1.merge(h2);
    assert.equal(h1.size, 6);
    assert.equal(h2.size, 0);
    assert.equal(h1.findMin()?.key, 1);
  });

  it('handles empty heap', () => {
    const h = new BinomialHeapMerge<number>();
    assert.equal(h.findMin(), null);
    assert.equal(h.extractMin(), null);
    assert.ok(h.empty);
  });

  it('correctly handles duplicate keys', () => {
    const h = new BinomialHeapMerge<string>();
    h.insert(1, 'first');
    h.insert(1, 'second');
    assert.equal(h.size, 2);
    h.extractMin();
    assert.equal(h.size, 1);
  });
});
