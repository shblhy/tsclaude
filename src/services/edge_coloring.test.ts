import { strict as assert } from "assert";
import { test } from "node:test";
import { edgeColoring, edgeColoringVizing } from "./edge_coloring.js";

test("edgeColoring: simple triangle (K3)", () => {
  // K3 has max degree 2 but needs 3 colors (odd cycle)
  const edges = [[0,1],[1,2],[2,0]];
  const colors = edgeColoring(3, edges);
  assert.equal(colors.length, 3);
  // Adjacent edges must have different colors
  for (let i = 0; i < edges.length; i++) {
    for (let j = i + 1; j < edges.length; j++) {
      const [u1, v1] = edges[i];
      const [u2, v2] = edges[j];
      const share = u1 === u2 || u1 === v2 || v1 === u2 || v1 === v2;
      if (share) assert.notEqual(colors[i], colors[j]);
    }
  }
});

test("edgeColoring: path graph", () => {
  // Path: 0-1-2-3, max degree 2, needs 2 colors
  const edges = [[0,1],[1,2],[2,3]];
  const colors = edgeColoring(4, edges);
  assert.equal(colors.length, 3);
  // Adjacent edges must differ
  assert.notEqual(colors[0], colors[1]); // 0-1 and 1-2 share node 1
  assert.notEqual(colors[1], colors[2]); // 1-2 and 2-3 share node 2
});

test("edgeColoring: star graph K1,4", () => {
  // Star with center 0, max degree 4, needs 4 colors
  const edges = [[0,1],[0,2],[0,3],[0,4]];
  const colors = edgeColoring(5, edges);
  // All edges adjacent to center must differ
  const colorsSet = new Set(colors);
  assert.equal(colorsSet.size, 4);
});

test("edgeColoring: complete graph K4", () => {
  // K4: max degree 3, needs 3 colors (Vizing class 1)
  const edges = [[0,1],[0,2],[0,3],[1,2],[1,3],[2,3]];
  const colors = edgeColoring(4, edges);
  assert.equal(colors.length, 6);
  // Verify proper coloring
  for (let i = 0; i < edges.length; i++) {
    for (let j = i + 1; j < edges.length; j++) {
      const [u1, v1] = edges[i];
      const [u2, v2] = edges[j];
      const share = u1 === u2 || u1 === v2 || v1 === u2 || v1 === v2;
      if (share) assert.notEqual(colors[i], colors[j]);
    }
  }
});

test("edgeColoringVizing: uses at most delta+1 colors", () => {
  const edges = [[0,1],[1,2],[2,3],[3,0],[0,2]];
  const { colors, numColors } = edgeColoringVizing(4, edges);
  const maxDeg = 3; // node 0 has degree 3
  assert.ok(numColors <= maxDeg + 1);
  // Verify proper edge coloring
  for (let i = 0; i < edges.length; i++) {
    for (let j = i + 1; j < edges.length; j++) {
      const [u1, v1] = edges[i];
      const [u2, v2] = edges[j];
      const share = u1 === u2 || u1 === v2 || v1 === u2 || v1 === v2;
      if (share) assert.notEqual(colors[i], colors[j]);
    }
  }
});

test("edgeColoring: bipartite graph K2,3", () => {
  // K2,3: max degree 3, needs exactly 3 colors
  const edges = [[0,2],[0,3],[0,4],[1,2],[1,3],[1,4]];
  const colors = edgeColoring(5, edges);
  assert.equal(colors.length, 6);
  for (let i = 0; i < edges.length; i++) {
    for (let j = i + 1; j < edges.length; j++) {
      const [u1, v1] = edges[i];
      const [u2, v2] = edges[j];
      const share = u1 === u2 || u1 === v2 || v1 === u2 || v1 === v2;
      if (share) assert.notEqual(colors[i], colors[j]);
    }
  }
});
