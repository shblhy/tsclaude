import { strict as assert } from 'assert';
import { test } from 'node:test';
import { DisjointSparseTable } from './disjoint_sparse_table.ts';

test('range max query', () => {
  const dst = new DisjointSparseTable([3, 1, 4, 1, 5, 9, 2, 6], Math.max);
  assert.equal(dst.query(0, 7), 9);
  assert.equal(dst.query(0, 4), 5);
  assert.equal(dst.query(5, 7), 9);
});

test('single element', () => {
  const dst = new DisjointSparseTable([7, 3, 5], Math.max);
  assert.equal(dst.query(1, 1), 3);
});

test('range min query', () => {
  const dst = new DisjointSparseTable([3, 1, 4, 1, 5], Math.min);
  assert.equal(dst.query(0, 4), 1);
  assert.equal(dst.query(2, 4), 1);
});
