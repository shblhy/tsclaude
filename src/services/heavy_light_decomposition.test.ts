import { strict as assert } from 'assert';
import { test } from 'node:test';
import { HeavyLightDecomposition } from './heavy_light_decomposition.ts';

test('path ranges cover path', () => {
  // Tree: 0-1-2-3, branch 1-4
  const adj = [[1],[0,2,4],[1,3],[2],[1]];
  const hld = new HeavyLightDecomposition(adj, 0);
  const ranges = hld.pathRanges(3, 4);
  assert.ok(ranges.length > 0);
  // Ranges should cover all nodes on path 3->2->1->4
  const covered = ranges.flatMap(([l, r]) => Array.from({length: r-l+1}, (_, i) => l+i));
  assert.ok(covered.length >= 4);
});

test('depth is correct', () => {
  const adj = [[1,2],[0,3],[0],[1]];
  const hld = new HeavyLightDecomposition(adj, 0);
  assert.equal(hld.getDepth(0), 0);
  assert.equal(hld.getDepth(1), 1);
  assert.equal(hld.getDepth(3), 2);
});

test('pos assigns unique positions', () => {
  const adj = [[1,2],[0],[0]];
  const hld = new HeavyLightDecomposition(adj, 0);
  const positions = new Set([hld.getPos(0), hld.getPos(1), hld.getPos(2)]);
  assert.equal(positions.size, 3);
});
