import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { LeftistHeap } from './leftist_heap.js';

describe('LeftistHeap', () => {
  it('insert and findMin', () => {
    const h = new LeftistHeap();
    h.insert(5);
    h.insert(3);
    h.insert(8);
    assert.equal(h.findMin(), 3);
  });

  it('deleteMin removes minimum', () => {
    const h = new LeftistHeap();
    h.insert(5);
    h.insert(3);
    h.insert(8);
    assert.equal(h.deleteMin(), 3);
    assert.equal(h.findMin(), 5);
  });

  it('merge two heaps', () => {
    const h1 = new LeftistHeap();
    h1.insert(1);
    h1.insert(3);
    const h2 = new LeftistHeap();
    h2.insert(2);
    h2.insert(4);
    h1.merge(h2);
    assert.equal(h1.findMin(), 1);
    assert.equal(h1.size(), 4);
  });

  it('returns null for empty heap', () => {
    const h = new LeftistHeap();
    assert.equal(h.findMin(), null);
    assert.equal(h.deleteMin(), null);
  });

  it('heap sort via repeated deleteMin', () => {
    const h = new LeftistHeap();
    [5, 2, 8, 1, 9, 3].forEach(x => h.insert(x));
    const result: number[] = [];
    while (h.size() > 0) result.push(h.deleteMin()!);
    assert.deepEqual(result, [1, 2, 3, 5, 8, 9]);
  });
});
