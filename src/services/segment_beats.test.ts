import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { SegmentBeats } from './segment_beats.js';

describe('SegmentBeats', () => {
  it('range chmin and range sum query', () => {
    const arr = [5, 3, 7, 2, 8];
    const st = new SegmentBeats(arr);
    // Apply chmin(4) on range [0,4]: each element becomes min(elem, 4)
    st.rangeChmin(0, 4, 4);
    // arr becomes [4,3,4,2,4], sum = 17
    assert.equal(st.querySum(0, 4), 17);
  });

  it('range sum query without modification', () => {
    const arr = [1, 2, 3, 4, 5];
    const st = new SegmentBeats(arr);
    assert.equal(st.querySum(0, 4), 15);
    assert.equal(st.querySum(1, 3), 9);
  });

  it('range max query', () => {
    const arr = [3, 1, 4, 1, 5, 9, 2, 6];
    const st = new SegmentBeats(arr);
    assert.equal(st.queryMax(0, 7), 9);
    assert.equal(st.queryMax(0, 3), 4);
  });

  it('multiple chmin operations', () => {
    const arr = [10, 8, 6, 4, 2];
    const st = new SegmentBeats(arr);
    st.rangeChmin(0, 4, 7);
    // [7,7,6,4,2]
    assert.equal(st.querySum(0, 4), 26);
    st.rangeChmin(0, 2, 5);
    // [5,5,5,4,2]
    assert.equal(st.querySum(0, 4), 21);
  });
});
