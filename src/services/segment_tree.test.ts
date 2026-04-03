import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { SegmentTree } from './segment_tree.ts';

describe('SegmentTree - sum', () => {
  it('queries full range sum', () => {
    const st = new SegmentTree([1, 2, 3, 4, 5], 'sum');
    assert.equal(st.query(0, 4), 15);
  });

  it('queries partial range sum', () => {
    const st = new SegmentTree([1, 2, 3, 4, 5], 'sum');
    assert.equal(st.query(1, 3), 9);
  });

  it('updates a value', () => {
    const st = new SegmentTree([1, 2, 3, 4, 5], 'sum');
    st.update(2, 10); // 3 -> 10
    assert.equal(st.query(0, 4), 22);
  });
});

describe('SegmentTree - min', () => {
  it('queries range minimum', () => {
    const st = new SegmentTree([5, 3, 8, 1, 4], 'min');
    assert.equal(st.query(1, 4), 1);
  });

  it('update reflects in query', () => {
    const st = new SegmentTree([5, 3, 8, 1, 4], 'min');
    st.update(3, 10); // 1 -> 10
    assert.equal(st.query(0, 4), 3);
  });
});

describe('SegmentTree - max', () => {
  it('queries range maximum', () => {
    const st = new SegmentTree([2, 7, 4, 9, 1], 'max');
    assert.equal(st.query(0, 3), 9);
  });
});

describe('SegmentTree - errors', () => {
  it('throws for invalid query range', () => {
    const st = new SegmentTree([1, 2, 3], 'sum');
    assert.throws(() => st.query(-1, 2));
    assert.throws(() => st.query(0, 5));
  });

  it('throws for invalid update index', () => {
    const st = new SegmentTree([1, 2, 3], 'sum');
    assert.throws(() => st.update(5, 0));
  });
});
