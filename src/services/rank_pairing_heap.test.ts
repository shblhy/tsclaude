import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { RankPairingHeap } from './rank_pairing_heap.js';

describe('RankPairingHeap', () => {
  it('creates empty heap', () => {
    const h = new RankPairingHeap<number>((a, b) => a - b);
    assert.equal(h.isEmpty(), true);
    assert.equal(h.size(), 0);
  });

  it('insert and findMin', () => {
    const h = new RankPairingHeap<number>((a, b) => a - b);
    h.insert(5);
    h.insert(3);
    h.insert(7);
    assert.equal(h.findMin(), 3);
  });

  it('deleteMin returns minimum', () => {
    const h = new RankPairingHeap<number>((a, b) => a - b);
    h.insert(5);
    h.insert(3);
    h.insert(7);
    assert.equal(h.deleteMin(), 3);
    assert.equal(h.findMin(), 5);
    assert.equal(h.size(), 2);
  });

  it('deleteMin sorted order', () => {
    const h = new RankPairingHeap<number>((a, b) => a - b);
    [5, 2, 8, 1, 9, 3, 4, 6, 7].forEach(x => h.insert(x));
    const result: number[] = [];
    while (!h.isEmpty()) result.push(h.deleteMin()!);
    assert.deepEqual(result, [1, 2, 3, 4, 5, 6, 7, 8, 9]);
  });

  it('handles single element', () => {
    const h = new RankPairingHeap<number>((a, b) => a - b);
    h.insert(42);
    assert.equal(h.findMin(), 42);
    assert.equal(h.deleteMin(), 42);
    assert.equal(h.isEmpty(), true);
  });

  it('throws on findMin of empty', () => {
    const h = new RankPairingHeap<number>((a, b) => a - b);
    assert.throws(() => h.findMin());
  });

  it('works with max-heap comparator', () => {
    const h = new RankPairingHeap<number>((a, b) => b - a);
    [3, 1, 4, 1, 5].forEach(x => h.insert(x));
    assert.equal(h.findMin(), 5); // max element
    const result: number[] = [];
    while (!h.isEmpty()) result.push(h.deleteMin()!);
    assert.deepEqual(result, [5, 4, 3, 1, 1]);
  });

  it('size tracks insertions and deletions', () => {
    const h = new RankPairingHeap<number>((a, b) => a - b);
    for (let i = 0; i < 10; i++) h.insert(i);
    assert.equal(h.size(), 10);
    h.deleteMin();
    assert.equal(h.size(), 9);
  });
});
