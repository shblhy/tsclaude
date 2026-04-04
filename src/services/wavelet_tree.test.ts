import { strict as assert } from 'assert';
import { test } from 'node:test';
import { WaveletTree } from './wavelet_tree.ts';

test('kth smallest in full range', () => {
  const arr = [3, 1, 4, 1, 5, 9, 2, 6];
  const wt = new WaveletTree(arr, 1, 9);
  assert.equal(wt.kth(0, 7, 1), 1);
  assert.equal(wt.kth(0, 7, 2), 1);
  assert.equal(wt.kth(0, 7, 8), 9);
});

test('kth smallest in subrange', () => {
  const arr = [5, 3, 1, 4, 2];
  const wt = new WaveletTree(arr, 1, 5);
  assert.equal(wt.kth(0, 4, 3), 3);
});
