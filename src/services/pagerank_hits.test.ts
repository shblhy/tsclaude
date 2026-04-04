import { strict as assert } from "assert";
import { test } from "node:test";
import { pageRank, hits } from "./pagerank_hits.js";

// Simple directed graph: nodes 0,1,2,3
// 0->1, 0->2, 1->2, 2->0, 3->2
const edges = [
  [0, 1],
  [0, 2],
  [1, 2],
  [2, 0],
  [3, 2],
];

test("pageRank returns scores summing to 1", () => {
  const pr = pageRank(4, edges, 0.85, 100);
  const sum = pr.reduce((a, b) => a + b, 0);
  assert.ok(Math.abs(sum - 1.0) < 1e-6);
});

test("pageRank: node 2 has highest rank (most in-links)", () => {
  const pr = pageRank(4, edges, 0.85, 100);
  const maxNode = pr.indexOf(Math.max(...pr));
  assert.strictEqual(maxNode, 2);
});

test("pageRank: node 3 has lowest rank (no in-links)", () => {
  const pr = pageRank(4, edges, 0.85, 100);
  const minNode = pr.indexOf(Math.min(...pr));
  assert.strictEqual(minNode, 3);
});

test("pageRank with damping 1.0 converges", () => {
  const pr = pageRank(4, edges, 1.0, 200);
  const sum = pr.reduce((a, b) => a + b, 0);
  assert.ok(Math.abs(sum - 1.0) < 1e-4);
});

test("hits returns hub and authority scores", () => {
  const { hub, authority } = hits(4, edges, 50);
  // All values should be non-negative
  for (const h of hub) assert.ok(h >= 0);
  for (const a of authority) assert.ok(a >= 0);
});

test("hits: node 0 has high hub score (points to many nodes)", () => {
  const { hub, authority } = hits(4, edges, 50);
  // Node 0 points to 1 and 2, so should have higher hub than node 3
  assert.ok(hub[0] >= hub[2]);
});

test("hits: node 2 has high authority (many point to it)", () => {
  const { hub, authority } = hits(4, edges, 50);
  // Node 2 is pointed to by 0,1,3 so highest authority
  assert.ok(authority[2] >= authority[0]);
  assert.ok(authority[2] >= authority[1]);
});

test("pageRank single node self-loop", () => {
  const pr = pageRank(1, [[0, 0]], 0.85, 100);
  assert.ok(Math.abs(pr[0] - 1.0) < 1e-6);
});
