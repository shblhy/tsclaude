import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { Fenwick2D } from './fenwick_2d.js';

test('Fenwick2D: single cell update and query', () => {
  const fw = new Fenwick2D(4, 4);
  fw.update(1, 1, 5);
  assert.strictEqual(fw.query(1, 1, 1, 1), 5);
});

test('Fenwick2D: multiple updates and prefix sum', () => {
  const fw = new Fenwick2D(4, 4);
  fw.update(1, 1, 1);
  fw.update(2, 2, 2);
  fw.update(3, 3, 3);
  // prefix sum (1,1) to (3,3) = 1+2+3 = 6
  assert.strictEqual(fw.query(1, 1, 3, 3), 6);
});

test('Fenwick2D: query submatrix', () => {
  const fw = new Fenwick2D(5, 5);
  fw.update(1, 1, 10);
  fw.update(2, 2, 20);
  fw.update(3, 3, 30);
  fw.update(4, 4, 40);
  // query (2,2) to (3,3) = 20+30 = 50
  assert.strictEqual(fw.query(2, 2, 3, 3), 50);
});

test('Fenwick2D: row sum', () => {
  const fw = new Fenwick2D(3, 3);
  fw.update(2, 1, 5);
  fw.update(2, 2, 7);
  fw.update(2, 3, 3);
  assert.strictEqual(fw.query(2, 1, 2, 3), 15);
});

test('Fenwick2D: full matrix sum', () => {
  const fw = new Fenwick2D(3, 3);
  for (let r = 1; r <= 3; r++) {
    for (let c = 1; c <= 3; c++) {
      fw.update(r, c, 1);
    }
  }
  assert.strictEqual(fw.query(1, 1, 3, 3), 9);
});
