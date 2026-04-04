import { strict as assert } from "assert";
import { test } from "node:test";
import { louvain, modularity } from "./louvain_community.js";

test("louvain detects two clear communities", () => {
  // Two cliques connected by single bridge edge
  // Clique 1: 0-1-2-3 (fully connected)
  // Clique 2: 4-5-6-7 (fully connected)
  // Bridge: 3-4
  const edges: [number, number, number][] = [];
  for (let i = 0; i < 4; i++)
    for (let j = i + 1; j < 4; j++) edges.push([i, j, 1]);
  for (let i = 4; i < 8; i++)
    for (let j = i + 1; j < 8; j++) edges.push([i, j, 1]);
  edges.push([3, 4, 1]);

  const communities = louvain(8, edges);
  // Nodes 0-3 should be in same community, 4-7 in another
  assert.strictEqual(communities[0], communities[1]);
  assert.strictEqual(communities[0], communities[2]);
  assert.strictEqual(communities[0], communities[3]);
  assert.strictEqual(communities[4], communities[5]);
  assert.strictEqual(communities[4], communities[6]);
  assert.strictEqual(communities[4], communities[7]);
  // The two groups should be different communities
  assert.notStrictEqual(communities[0], communities[4]);
});

test("louvain returns valid community assignment (0..n-1)", () => {
  const edges: [number, number, number][] = [
    [0, 1, 1],
    [1, 2, 1],
    [2, 0, 1],
  ];
  const communities = louvain(3, edges);
  assert.strictEqual(communities.length, 3);
  for (const c of communities) {
    assert.ok(c >= 0 && c < 3);
  }
});

test("modularity of perfect two-community partition", () => {
  const edges: [number, number, number][] = [];
  for (let i = 0; i < 4; i++)
    for (let j = i + 1; j < 4; j++) edges.push([i, j, 1]);
  for (let i = 4; i < 8; i++)
    for (let j = i + 1; j < 8; j++) edges.push([i, j, 1]);
  edges.push([3, 4, 0.01]); // very weak bridge

  const communities = [0, 0, 0, 0, 1, 1, 1, 1];
  const Q = modularity(8, edges, communities);
  // Should be positive and reasonably high
  assert.ok(Q > 0.3);
});

test("modularity of single community is <= perfect partition", () => {
  const edges: [number, number, number][] = [
    [0, 1, 1],
    [1, 2, 1],
    [0, 2, 1],
  ];
  const commSingle = [0, 0, 0];
  const commSplit = [0, 1, 2];
  const qSingle = modularity(3, edges, commSingle);
  const qSplit = modularity(3, edges, commSplit);
  // Single community has higher Q than fully split
  assert.ok(qSingle >= qSplit);
});
