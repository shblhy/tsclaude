import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { OrderStatisticTreap } from './treap_order_statistics.js';

describe('OrderStatisticTreap', () => {
  it('finds kth smallest element (0-indexed)', () => {
    const t = new OrderStatisticTreap<number>();
    [5, 3, 7, 1, 4].forEach(v => t.insert(v));
    assert.equal(t.kthSmallest(0), 1);
    assert.equal(t.kthSmallest(1), 3);
    assert.equal(t.kthSmallest(2), 4);
    assert.equal(t.kthSmallest(4), 7);
  });

  it('finds rank (count of elements less than v)', () => {
    const t = new OrderStatisticTreap<number>();
    [5, 3, 7, 1, 4].forEach(v => t.insert(v));
    assert.equal(t.rank(1), 0);
    assert.equal(t.rank(4), 2);
    assert.equal(t.rank(7), 4);
    assert.equal(t.rank(10), 5);
  });

  it('maintains order after deletions', () => {
    const t = new OrderStatisticTreap<number>();
    [1, 2, 3, 4, 5].forEach(v => t.insert(v));
    t.delete(3);
    assert.equal(t.size(), 4);
    assert.equal(t.kthSmallest(2), 4);
  });

  it('tracks size correctly', () => {
    const t = new OrderStatisticTreap<number>();
    assert.equal(t.size(), 0);
    t.insert(1);
    t.insert(2);
    assert.equal(t.size(), 2);
    t.delete(1);
    assert.equal(t.size(), 1);
  });
});
