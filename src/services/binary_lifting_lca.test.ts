import { strict as assert } from 'assert';
import { test } from 'node:test';
import { BinaryLiftingLCA } from './binary_lifting_lca.ts';

test('lca in weighted tree', () => {
  const edges: Array<[number, number, number]> = [[0,1,1],[1,2,2],[1,3,3],[0,4,4]];
  const lca = new BinaryLiftingLCA(edges, 5, 0);
  assert.equal(lca.lca(2, 3), 1);
  assert.equal(lca.lca(2, 4), 0);
});

test('path distance', () => {
  const edges: Array<[number, number, number]> = [[0,1,1],[1,2,2],[0,3,5]];
  const lca = new BinaryLiftingLCA(edges, 4, 0);
  assert.equal(lca.pathDistance(2, 3), 8); // 2->1->0->3 = 2+1+5
});

test('same node distance is 0', () => {
  const edges: Array<[number, number, number]> = [[0,1,3],[0,2,4]];
  const lca = new BinaryLiftingLCA(edges, 3, 0);
  assert.equal(lca.pathDistance(1, 1), 0);
});
