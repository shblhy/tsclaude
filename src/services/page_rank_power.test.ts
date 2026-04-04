import { strict as assert } from 'assert';
import { test } from 'node:test';
import { pageRankPower } from './page_rank_power.js';

test('pageRankPower: all ranks sum to 1', () => {
  const edges = [[0,1],[1,2],[2,0],[0,2]];
  const ranks = pageRankPower(3, edges);
  const sum = ranks.reduce((a, b) => a + b, 0);
  assert.ok(Math.abs(sum - 1.0) < 1e-6);
});

test('pageRankPower: sink node (no out-edges) handled via dangling correction', () => {
  // node 2 has no out-edges
  const edges = [[0,1],[1,2]];
  const ranks = pageRankPower(3, edges);
  const sum = ranks.reduce((a, b) => a + b, 0);
  assert.ok(Math.abs(sum - 1.0) < 1e-6);
  for (const r of ranks) assert.ok(r > 0);
});

test('pageRankPower: star graph - hub has highest rank', () => {
  // nodes 1,2,3,4 all point to 0
  const edges = [[1,0],[2,0],[3,0],[4,0]];
  const ranks = pageRankPower(5, edges);
  const maxRank = Math.max(...ranks);
  assert.strictEqual(ranks[0], maxRank);
});

test('pageRankPower: uniform graph', () => {
  // complete directed graph - all ranks equal
  const n = 4;
  const edges: number[][] = [];
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (i !== j) edges.push([i, j]);
  const ranks = pageRankPower(n, edges);
  for (const r of ranks) assert.ok(Math.abs(r - 1/n) < 1e-6);
});
