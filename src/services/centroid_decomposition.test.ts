import { strict as assert } from 'assert';
import { test } from 'node:test';
import { CentroidDecomposition } from './centroid_decomposition.ts';

test('centroid path has nodes', () => {
  // Path graph: 0-1-2-3-4
  const adj = [[1], [0,2], [1,3], [2,4], [3]];
  const cd = new CentroidDecomposition(adj);
  const path = cd.getCentroidPath(0);
  assert.ok(path.length > 0);
  assert.equal(path[0], 0);
});

test('star graph centroid is center', () => {
  // Star: 0 connects to 1,2,3,4
  const adj = [[1,2,3,4],[0],[0],[0],[0]];
  const cd = new CentroidDecomposition(adj);
  // The centroid parent of leaf should eventually lead to root
  const path = cd.getCentroidPath(1);
  assert.ok(path.includes(0));
});

test('single node tree', () => {
  const cd = new CentroidDecomposition([[]] );
  assert.equal(cd.getCentroidParent(0), -1);
});
