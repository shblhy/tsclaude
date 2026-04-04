import { strict as assert } from 'assert';
import { test } from 'node:test';
import { LowestCommonAncestor } from './lowest_common_ancestor.ts';

test('lca in simple tree', () => {
  // Tree: 0-1-2, 0-3
  const adj = [[1, 3], [0, 2], [1], [0]];
  const lca = new LowestCommonAncestor(adj, 0);
  assert.equal(lca.lca(2, 3), 0);
  assert.equal(lca.lca(1, 2), 1);
  assert.equal(lca.lca(2, 2), 2);
});

test('depth is correct', () => {
  const adj = [[1, 2], [0, 3], [0], [1]];
  const lca = new LowestCommonAncestor(adj, 0);
  assert.equal(lca.getDepth(0), 0);
  assert.equal(lca.getDepth(1), 1);
  assert.equal(lca.getDepth(3), 2);
});

test('lca of node with itself', () => {
  const adj = [[1], [0, 2], [1]];
  const lca = new LowestCommonAncestor(adj, 0);
  assert.equal(lca.lca(1, 1), 1);
});
