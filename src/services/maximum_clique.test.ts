import { strict as assert } from "assert";
import { test } from "node:test";
import { bronKerbosch, maximumClique } from "./maximum_clique.js";

test("bronKerbosch finds all maximal cliques in triangle", () => {
  // Triangle graph: 0-1-2-0
  const adj = [
    [1, 2],
    [0, 2],
    [0, 1],
  ];
  const cliques = bronKerbosch(3, adj);
  // Should find one maximal clique: {0,1,2}
  assert.strictEqual(cliques.length, 1);
  assert.deepStrictEqual(cliques[0].sort(), [0, 1, 2]);
});

test("bronKerbosch finds multiple maximal cliques", () => {
  // 0-1-2, 2-3-4, with bridge 2 connecting both triangles
  const adj = [
    [1, 2],     // 0
    [0, 2],     // 1
    [0, 1, 3, 4], // 2
    [2, 4],     // 3
    [2, 3],     // 4
  ];
  const cliques = bronKerbosch(5, adj);
  // Maximal cliques: {0,1,2}, {2,3,4}
  assert.strictEqual(cliques.length, 2);
  const sorted = cliques.map((c) => c.sort((a, b) => a - b)).sort((a, b) => a[0] - b[0]);
  assert.deepStrictEqual(sorted[0], [0, 1, 2]);
  assert.deepStrictEqual(sorted[1], [2, 3, 4]);
});

test("maximumClique finds largest clique", () => {
  // Pentagon graph (5-cycle) - max clique size 2
  const adj = [[1, 4], [0, 2], [1, 3], [2, 4], [3, 0]];
  const clique = maximumClique(5, adj);
  assert.strictEqual(clique.length, 2);
});

test("maximumClique on complete graph K4", () => {
  const adj = [
    [1, 2, 3],
    [0, 2, 3],
    [0, 1, 3],
    [0, 1, 2],
  ];
  const clique = maximumClique(4, adj);
  assert.strictEqual(clique.length, 4);
});

test("maximumClique on empty graph returns single node", () => {
  const adj = [[], [], [], []];
  const clique = maximumClique(4, adj);
  assert.strictEqual(clique.length, 1);
});

test("bronKerbosch on single node", () => {
  const cliques = bronKerbosch(1, [[]]);
  assert.strictEqual(cliques.length, 1);
  assert.deepStrictEqual(cliques[0], [0]);
});
