import { strict as assert } from 'assert';
import { test } from 'node:test';
import { LazyPropagationSegTree } from './lazy_propagation_segtree.ts';

test('range sum without updates', () => {
  const st = new LazyPropagationSegTree([1, 2, 3, 4, 5]);
  assert.equal(st.rangeSum(0, 4), 15);
  assert.equal(st.rangeSum(1, 3), 9);
});

test('range add then range sum', () => {
  const st = new LazyPropagationSegTree([1, 2, 3, 4, 5]);
  st.rangeAdd(1, 3, 10);
  assert.equal(st.rangeSum(1, 3), 39);
  assert.equal(st.rangeSum(0, 4), 45);
});

test('multiple range updates', () => {
  const st = new LazyPropagationSegTree([0, 0, 0, 0, 0]);
  st.rangeAdd(0, 4, 5);
  st.rangeAdd(2, 4, 3);
  assert.equal(st.rangeSum(0, 1), 10);
  assert.equal(st.rangeSum(2, 4), 24);
});
