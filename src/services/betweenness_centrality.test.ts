import { strict as assert } from 'assert';
import { test } from 'node:test';
import { betweennessCentrality } from './betweenness_centrality.js';

test('betweennessCentrality: path graph - middle node highest', () => {
  // 0-1-2-3-4, node 2 is on all shortest paths
  const adj = [[1],[0,2],[1,3],[2,4],[3]];
  const bc = betweennessCentrality(5, adj);
  const maxIdx = bc.indexOf(Math.max(...bc));
  assert.strictEqual(maxIdx, 2);
});

test('betweennessCentrality: star graph - center has max betweenness', () => {
  // node 0 connects to 1,2,3,4
  const adj = [[1,2,3,4],[0],[0],[0],[0]];
  const bc = betweennessCentrality(5, adj);
  assert.strictEqual(bc.indexOf(Math.max(...bc)), 0);
});

test('betweennessCentrality: complete graph - all equal', () => {
  const n = 4;
  const adj = Array.from({ length: n }, (_, i) =>
    Array.from({ length: n }, (_, j) => j).filter(j => j !== i)
  );
  const bc = betweennessCentrality(n, adj);
  // all should be 0 (direct paths between every pair)
  for (const v of bc) assert.ok(Math.abs(v) < 1e-9);
});

test('betweennessCentrality: triangle', () => {
  const adj = [[1,2],[0,2],[0,1]];
  const bc = betweennessCentrality(3, adj);
  // symmetric - all equal
  assert.ok(Math.abs(bc[0] - bc[1]) < 1e-9);
  assert.ok(Math.abs(bc[1] - bc[2]) < 1e-9);
});
