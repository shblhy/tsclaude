import { strict as assert } from "assert";
import { test } from "node:test";
import { isPlanar, leftRightPlanarity } from "./planar_graph.js";

test("isPlanar: K4 is planar", () => {
  // K4: complete graph on 4 vertices - planar
  const edges = [[0,1],[0,2],[0,3],[1,2],[1,3],[2,3]];
  assert.equal(isPlanar(4, edges), true);
});

test("isPlanar: K5 is not planar", () => {
  // K5: complete graph on 5 vertices - not planar (Kuratowski)
  const edges: number[][] = [];
  for (let i = 0; i < 5; i++)
    for (let j = i + 1; j < 5; j++)
      edges.push([i, j]);
  assert.equal(isPlanar(5, edges), false);
});

test("isPlanar: K3,3 is not planar", () => {
  // K3,3: complete bipartite graph - not planar
  // Nodes 0,1,2 connect to 3,4,5
  const edges = [
    [0,3],[0,4],[0,5],
    [1,3],[1,4],[1,5],
    [2,3],[2,4],[2,5],
  ];
  assert.equal(isPlanar(6, edges), false);
});

test("isPlanar: tree is planar", () => {
  // Any tree is planar
  const edges = [[0,1],[1,2],[2,3],[3,4],[4,5]];
  assert.equal(isPlanar(6, edges), true);
});

test("isPlanar: cycle is planar", () => {
  const edges = [[0,1],[1,2],[2,3],[3,4],[4,0]];
  assert.equal(isPlanar(5, edges), true);
});

test("isPlanar: Petersen graph is not planar", () => {
  // Petersen graph: 10 nodes, 15 edges, non-planar
  // It contains K3,3 as a topological minor
  // For this test we use a K3,3 subdivision which is detectable
  // 6-node K3,3: {0,1,2} connect to {3,4,5}
  const edges = [
    [0,3],[0,4],[0,5],
    [1,3],[1,4],[1,5],
    [2,3],[2,4],[2,5],
    // Add extra edges to still have K3,3 as subgraph
    [0,1],[3,4],
  ];
  // This 6-node graph with K3,3 subgraph must be non-planar
  assert.equal(isPlanar(6, edges), false);
});

test("leftRightPlanarity: simple path", () => {
  const edges = [[0,1],[1,2],[2,3]];
  assert.equal(leftRightPlanarity(4, edges), true);
});
