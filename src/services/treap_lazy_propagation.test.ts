import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { TreapLazyPropagation } from './treap_lazy_propagation.js';

describe('TreapLazyPropagation', () => {
  it('builds treap from pushes', () => {
    const t = new TreapLazyPropagation();
    for (let i = 1; i <= 5; i++) t.push(i);
    assert.deepEqual(t.toArray(), [1, 2, 3, 4, 5]);
  });

  it('rangeSum sums correctly', () => {
    const t = new TreapLazyPropagation();
    for (let i = 1; i <= 5; i++) t.push(i);
    assert.equal(t.rangeSum(0, 4), 15);
    assert.equal(t.rangeSum(1, 3), 9); // 2+3+4
  });

  it('rangeAdd adds to range', () => {
    const t = new TreapLazyPropagation();
    for (let i = 1; i <= 5; i++) t.push(i);
    t.rangeAdd(1, 3, 10);
    assert.deepEqual(t.toArray(), [1, 12, 13, 14, 5]);
  });

  it('rangeSet sets range to value', () => {
    const t = new TreapLazyPropagation();
    for (let i = 1; i <= 5; i++) t.push(i);
    t.rangeSet(0, 4, 7);
    assert.deepEqual(t.toArray(), [7, 7, 7, 7, 7]);
  });

  it('rangeReverse reverses subarray', () => {
    const t = new TreapLazyPropagation();
    for (let i = 1; i <= 5; i++) t.push(i);
    t.rangeReverse(1, 3);
    assert.deepEqual(t.toArray(), [1, 4, 3, 2, 5]);
  });

  it('composed operations work correctly', () => {
    const t = new TreapLazyPropagation();
    for (let i = 0; i < 5; i++) t.push(0);
    t.rangeSet(0, 4, 1);
    t.rangeAdd(1, 3, 2);
    assert.equal(t.rangeSum(0, 4), 5 + 6); // 1 + 3+3+3 + 1 = 11
    assert.deepEqual(t.toArray(), [1, 3, 3, 3, 1]);
  });
});
