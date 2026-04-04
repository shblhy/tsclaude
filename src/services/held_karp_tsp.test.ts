import { strict as assert } from 'assert';
import { test } from 'node:test';
import { heldKarpTSP } from './held_karp_tsp.js';

test('heldKarpTSP: 4-city tour', () => {
  // Square: 0-1-2-3-0 with cost 4 (each edge=1)
  const dist = [
    [0, 1, 2, 1],
    [1, 0, 1, 2],
    [2, 1, 0, 1],
    [1, 2, 1, 0],
  ];
  const r = heldKarpTSP(dist);
  assert.strictEqual(r.cost, 4);
  assert.strictEqual(r.tour.length, 5); // includes return to start
  assert.strictEqual(r.tour[0], 0);
  assert.strictEqual(r.tour[4], 0);
});

test('heldKarpTSP: trivial 2-city', () => {
  const dist = [[0, 5], [5, 0]];
  const r = heldKarpTSP(dist);
  assert.strictEqual(r.cost, 10);
});

test('heldKarpTSP: 3-city', () => {
  const dist = [[0,2,9],[2,0,6],[9,6,0]];
  const r = heldKarpTSP(dist);
  assert.strictEqual(r.cost, 17); // 0->1->2->0 = 2+6+9=17
});

test('heldKarpTSP: tour visits each city once', () => {
  const n = 5;
  const dist = Array.from({length:n}, (_,i) => Array.from({length:n}, (_,j) => i===j?0:Math.abs(i-j)));
  const r = heldKarpTSP(dist);
  const inner = r.tour.slice(1, -1);
  const visited = new Set(inner);
  assert.strictEqual(visited.size, n - 1);
});
