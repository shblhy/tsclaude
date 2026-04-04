import { strict as assert } from 'assert';
import { test } from 'node:test';
import { PersistentSegmentTree } from './persistent_segment_tree.ts';

test('initial query', () => {
  const pst = new PersistentSegmentTree([1, 2, 3, 4, 5]);
  assert.equal(pst.query(0, 0, 4), 15);
  assert.equal(pst.query(0, 1, 3), 9);
});

test('update creates new version', () => {
  const pst = new PersistentSegmentTree([1, 2, 3, 4, 5]);
  const v1 = pst.update(0, 2, 10);
  assert.equal(pst.query(v1, 0, 4), 22);
  assert.equal(pst.query(0, 0, 4), 15); // original unchanged
});

test('multiple versions', () => {
  const pst = new PersistentSegmentTree([1, 1, 1, 1]);
  const v1 = pst.update(0, 0, 5);
  const v2 = pst.update(v1, 1, 5);
  assert.equal(pst.query(0, 0, 3), 4);
  assert.equal(pst.query(v1, 0, 3), 8);
  assert.equal(pst.query(v2, 0, 3), 12);
});
