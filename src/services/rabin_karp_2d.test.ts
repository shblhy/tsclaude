import { strict as assert } from 'assert';
import { test } from 'node:test';
import { RabinKarp2D } from './rabin_karp_2d.ts';

test('finds pattern in text', () => {
  const text = [[1,2,3],[4,5,6],[7,8,9]];
  const pattern = [[5,6],[8,9]];
  const rk = new RabinKarp2D();
  const results = rk.find(text, pattern);
  assert.equal(results.length, 1);
  assert.deepEqual(results[0], [1, 1]);
});

test('pattern not found', () => {
  const text = [[1,2],[3,4]];
  const pattern = [[5,6],[7,8]];
  const rk = new RabinKarp2D();
  assert.equal(rk.find(text, pattern).length, 0);
});

test('multiple occurrences', () => {
  const text = [[1,1,1],[1,1,1],[1,1,1]];
  const pattern = [[1,1],[1,1]];
  const rk = new RabinKarp2D();
  const results = rk.find(text, pattern);
  assert.equal(results.length, 4);
});
