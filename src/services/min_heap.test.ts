import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { MinHeap } from './min_heap.ts';

describe('MinHeap', () => {
  it('starts empty', () => {
    const h = new MinHeap<number>();
    assert.equal(h.isEmpty(), true);
    assert.equal(h.size, 0);
  });

  it('peek returns min without removing', () => {
    const h = new MinHeap<number>();
    h.push(5); h.push(3); h.push(8);
    assert.equal(h.peek(), 3);
    assert.equal(h.size, 3);
  });

  it('pop returns elements in sorted order', () => {
    const h = new MinHeap<number>();
    [5, 2, 8, 1, 9, 3].forEach(n => h.push(n));
    const result = [];
    while (!h.isEmpty()) result.push(h.pop());
    assert.deepEqual(result, [1, 2, 3, 5, 8, 9]);
  });

  it('pop from empty returns undefined', () => {
    const h = new MinHeap<number>();
    assert.equal(h.pop(), undefined);
  });

  it('supports custom comparator', () => {
    const h = new MinHeap<string>((a, b) => b.length - a.length); // max-heap by length
    h.push('a'); h.push('bbb'); h.push('cc');
    assert.equal(h.pop(), 'bbb');
  });

  it('toSortedArray returns sorted copy', () => {
    const h = new MinHeap<number>();
    [3, 1, 4, 1, 5, 9].forEach(n => h.push(n));
    const sorted = h.toSortedArray();
    assert.deepEqual(sorted, [1, 1, 3, 4, 5, 9]);
    assert.equal(h.size, 6); // original unchanged
  });

  it('clear empties heap', () => {
    const h = new MinHeap<number>();
    h.push(1); h.push(2);
    h.clear();
    assert.equal(h.isEmpty(), true);
  });
});
