import { strict as assert } from 'assert';
import { test } from 'node:test';
import { EulerTourTree } from './euler_tour_tree.ts';

test('ancestor check', () => {
  // Tree: 0-1-2, 0-3
  const adj = [[1,3],[0,2],[1],[0]];
  const ett = new EulerTourTree(adj, 0);
  assert.equal(ett.isAncestor(0, 1), true);
  assert.equal(ett.isAncestor(0, 2), true);
  assert.equal(ett.isAncestor(1, 3), false);
});

test('subtree range contains all descendants', () => {
  const adj = [[1,2],[0,3],[0],[1]];
  const ett = new EulerTourTree(adj, 0);
  const [l, r] = ett.subtreeRange(0);
  assert.equal(l, 0);
  assert.equal(r, adj.length - 1);
});

test('leaf subtree has equal in and out', () => {
  const adj = [[1,2],[0],[0]];
  const ett = new EulerTourTree(adj, 0);
  const [l, r] = ett.subtreeRange(1);
  assert.equal(l, r);
});

test('order array contains all nodes', () => {
  const adj = [[1,2],[0],[0]];
  const ett = new EulerTourTree(adj, 0);
  const order = ett.getOrder();
  assert.equal(order.length, 3);
  assert.ok(order.includes(0) && order.includes(1) && order.includes(2));
});
