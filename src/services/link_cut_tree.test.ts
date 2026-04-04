import { strict as assert } from 'assert';
import { test } from 'node:test';
import { LinkCutTree } from './link_cut_tree.ts';

test('link and connected', () => {
  const lct = new LinkCutTree(5);
  lct.link(1, 2);
  lct.link(2, 3);
  assert.equal(lct.connected(1, 3), true);
  assert.equal(lct.connected(1, 4), false);
});

test('cut disconnects nodes', () => {
  const lct = new LinkCutTree(4);
  lct.link(1, 2);
  lct.link(2, 3);
  lct.cut(1, 2);
  assert.equal(lct.connected(1, 3), false);
  assert.equal(lct.connected(2, 3), true);
});

test('node connected to itself', () => {
  const lct = new LinkCutTree(3);
  assert.equal(lct.connected(1, 1), true);
});
