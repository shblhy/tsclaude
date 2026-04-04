import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { SplayTreeLazy } from './splay_tree_lazy.js';

describe('SplayTreeLazy', () => {
  it('inserts and retrieves elements in order', () => {
    const st = new SplayTreeLazy();
    st.insert(1);
    st.insert(2);
    st.insert(3);
    assert.deepEqual(st.toArray(), [1, 2, 3]);
  });

  it('rangeSum returns correct sum', () => {
    const st = new SplayTreeLazy();
    for (let i = 1; i <= 5; i++) st.insert(i);
    assert.equal(st.rangeSum(0, 4), 15);
    assert.equal(st.rangeSum(1, 3), 9);
  });

  it('rangeAdd adds to all elements', () => {
    const st = new SplayTreeLazy();
    for (let i = 1; i <= 5; i++) st.insert(i);
    st.rangeAdd(0, 4, 10);
    const arr = st.toArray();
    assert.deepEqual(arr, [11, 12, 13, 14, 15]);
  });

  it('inserts many elements', () => {
    const st = new SplayTreeLazy();
    for (let i = 0; i < 10; i++) st.insert(i);
    assert.deepEqual(st.toArray(), [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]);
  });

  it('rangeSum empty range returns 0', () => {
    const st = new SplayTreeLazy();
    assert.equal(st.rangeSum(0, 0), 0);
  });
});
