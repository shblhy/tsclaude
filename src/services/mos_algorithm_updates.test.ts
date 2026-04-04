import { strict as assert } from 'assert';
import { test } from 'node:test';
import { MoWithUpdates } from './mos_algorithm_updates.ts';

test('basic range sum without updates', () => {
  const mo = new MoWithUpdates([1, 2, 3, 4, 5]);
  const id1 = mo.addQuery(0, 2);
  const id2 = mo.addQuery(1, 4);
  const results = mo.processSumQueries();
  assert.equal(results[id1], 6);
  assert.equal(results[id2], 14);
});

test('range sum with updates', () => {
  const mo = new MoWithUpdates([1, 2, 3, 4, 5]);
  mo.addUpdate(2, 10);
  const id = mo.addQuery(0, 4);
  const results = mo.processSumQueries();
  assert.equal(results[id], 22); // 1+2+10+4+5
});
