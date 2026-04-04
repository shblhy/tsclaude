import { strict as assert } from 'assert';
import { test } from 'node:test';
import { eigenvectorCentrality, hitsAlgorithm } from './eigenvector_centrality.js';

test('eigenvectorCentrality: star graph - hub highest', () => {
  const adj = [[1,2,3,4],[0],[0],[0],[0]];
  const ec = eigenvectorCentrality(5, adj);
  assert.strictEqual(ec.indexOf(Math.max(...ec)), 0);
});

test('eigenvectorCentrality: scores sum to 1 (normalised)', () => {
  const adj = [[1,2],[0,2],[0,1]];
  const ec = eigenvectorCentrality(3, adj);
  const norm = Math.sqrt(ec.reduce((s, v) => s + v * v, 0));
  assert.ok(Math.abs(norm - 1.0) < 1e-5);
});

test('eigenvectorCentrality: complete graph all equal', () => {
  const n = 4;
  const adj = Array.from({length:n}, (_,i) => Array.from({length:n}, (_,j) => j).filter(j=>j!==i));
  const ec = eigenvectorCentrality(n, adj);
  for (const v of ec) assert.ok(Math.abs(v - ec[0]) < 1e-5);
});

test('hitsAlgorithm: directed graph hub and authority scores', () => {
  // 0->1, 0->2, 1->3, 2->3 - node 0 is good hub, node 3 good authority
  const n = 4;
  const edges = [[0,1],[0,2],[1,3],[2,3]];
  const { hub, authority } = hitsAlgorithm(n, edges);
  assert.strictEqual(hub.indexOf(Math.max(...hub)), 0);
  assert.strictEqual(authority.indexOf(Math.max(...authority)), 3);
});
