import { strict as assert } from 'assert';
import { test } from 'node:test';
import { RollingHash2D } from './rolling_hash_2d.ts';

test('same submatrices have equal hash', () => {
  const grid = [
    [1, 2, 3],
    [4, 5, 6],
    [1, 2, 3]
  ];
  const rh = new RollingHash2D(grid);
  assert.equal(rh.getHash(0, 0, 0, 2), rh.getHash(2, 0, 2, 2));
});

test('different submatrices have different hash', () => {
  const grid = [
    [1, 2, 3],
    [4, 5, 6],
    [7, 8, 9]
  ];
  const rh = new RollingHash2D(grid);
  assert.notEqual(rh.getHash(0, 0, 1, 1), rh.getHash(1, 1, 2, 2));
});

test('single cell hash', () => {
  const grid = [[42]];
  const rh = new RollingHash2D(grid);
  assert.ok(rh.getHash(0, 0, 0, 0) >= 0);
});
