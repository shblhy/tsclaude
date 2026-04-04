import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { IntervalUnion } from './interval_union.js';

describe('IntervalUnion', () => {
  it('merges overlapping intervals', () => {
    const iu = new IntervalUnion();
    iu.add(1, 3);
    iu.add(2, 5);
    const result = iu.getIntervals();
    assert.deepEqual(result, [[1, 5]]);
  });

  it('keeps disjoint intervals separate', () => {
    const iu = new IntervalUnion();
    iu.add(1, 2);
    iu.add(4, 6);
    const result = iu.getIntervals();
    assert.deepEqual(result, [[1, 2], [4, 6]]);
  });

  it('merges adjacent intervals', () => {
    const iu = new IntervalUnion();
    iu.add(1, 3);
    iu.add(3, 5);
    const result = iu.getIntervals();
    assert.deepEqual(result, [[1, 5]]);
  });

  it('merges multiple overlapping intervals', () => {
    const iu = new IntervalUnion();
    iu.add(1, 4);
    iu.add(2, 6);
    iu.add(5, 8);
    const result = iu.getIntervals();
    assert.deepEqual(result, [[1, 8]]);
  });

  it('calculates total length', () => {
    const iu = new IntervalUnion();
    iu.add(1, 3);
    iu.add(5, 8);
    assert.equal(iu.totalLength(), 5);
  });

  it('checks if a point is covered', () => {
    const iu = new IntervalUnion();
    iu.add(1, 5);
    iu.add(10, 15);
    assert.equal(iu.contains(3), true);
    assert.equal(iu.contains(7), false);
    assert.equal(iu.contains(12), true);
  });

  it('removes interval', () => {
    const iu = new IntervalUnion();
    iu.add(1, 10);
    iu.remove(3, 7);
    const result = iu.getIntervals();
    assert.deepEqual(result, [[1, 3], [7, 10]]);
  });

  it('handles empty union', () => {
    const iu = new IntervalUnion();
    assert.deepEqual(iu.getIntervals(), []);
    assert.equal(iu.totalLength(), 0);
    assert.equal(iu.contains(5), false);
  });
});
