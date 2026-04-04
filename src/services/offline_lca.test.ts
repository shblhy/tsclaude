import { strict as assert } from 'assert';
import { test } from 'node:test';
import { OfflineLCA } from './offline_lca.ts';

test('offline lca queries', () => {
  const lca = new OfflineLCA(5);
  lca.addEdge(0, 1);
  lca.addEdge(0, 2);
  lca.addEdge(1, 3);
  lca.addEdge(1, 4);
  const queries: Array<[number, number]> = [[3, 4], [3, 2], [4, 0]];
  const results = lca.solve(queries, 0);
  assert.equal(results[0], 1); // lca(3,4) = 1
  assert.equal(results[1], 0); // lca(3,2) = 0
  assert.equal(results[2], 0); // lca(4,0) = 0
});

test('lca with self query', () => {
  const lca = new OfflineLCA(3);
  lca.addEdge(0, 1);
  lca.addEdge(0, 2);
  const results = lca.solve([[1, 1]], 0);
  assert.equal(results[0], 1);
});
