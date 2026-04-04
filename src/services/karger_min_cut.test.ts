import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { kargerMinCut } from "./karger_min_cut.js";

describe("KargerMinCut", () => {
  it("finds min cut of simple graph", () => {
    // Triangle graph: min cut = 2
    const edges = [[0, 1], [1, 2], [0, 2]];
    const cut = kargerMinCut(3, edges, 50);
    assert.equal(cut, 2);
  });

  it("finds min cut of path graph", () => {
    // Path 0-1-2-3: min cut = 1 (any single edge)
    const edges = [[0, 1], [1, 2], [2, 3]];
    const cut = kargerMinCut(4, edges, 50);
    assert.equal(cut, 1);
  });

  it("handles complete graph K4", () => {
    // K4 min cut = 3
    const edges = [[0,1],[0,2],[0,3],[1,2],[1,3],[2,3]];
    const cut = kargerMinCut(4, edges, 100);
    assert.equal(cut, 3);
  });

  it("handles two-component bridge graph", () => {
    // Two triangles connected by single edge: min cut = 1
    const edges = [[0,1],[1,2],[0,2], [3,4],[4,5],[3,5], [2,3]];
    const cut = kargerMinCut(6, edges, 100);
    assert.equal(cut, 1);
  });

  it("handles single edge graph", () => {
    const edges = [[0, 1]];
    const cut = kargerMinCut(2, edges, 10);
    assert.equal(cut, 1);
  });
});
