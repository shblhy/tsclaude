import { strict as assert } from 'assert';
import { test } from 'node:test';
import { closenessCentrality } from './closeness_centrality.js';

test('closenessCentrality: path graph - center highest', () => {
  const adj = [[1],[0,2],[1,3],[2,4],[3]];
  const cc = closenessCentrality(5, adj);
  assert.strictEqual(cc.indexOf(Math.max(...cc)), 2);
});

test('closenessCentrality: complete graph - all equal', () => {
  const n = 4;
  const adj = Array.from({ length: n }, (_, i) =>
    Array.from({ length: n }, (_, j) => j).filter(j => j !== i)
  );
  const cc = closenessCentrality(n, adj);
  for (const v of cc) assert.ok(Math.abs(v - cc[0]) < 1e-9);
});

test('closenessCentrality: star - center equals 1', () => {
  const adj = [[1,2,3,4],[0],[0],[0],[0]];
  const cc = closenessCentrality(5, adj);
  assert.ok(Math.abs(cc[0] - 1.0) < 1e-9);
});

test('closenessCentrality: disconnected nodes get 0', () => {
  // node 3 isolated
  const adj = [[1],[0,2],[1],[],[]];
  const cc = closenessCentrality(5, adj);
  assert.ok(cc[3] === 0 || cc[4] === 0);
});
