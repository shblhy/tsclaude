import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { greedyColoring, chromaticNumber } from "./graph_coloring.js";

describe("greedyColoring", () => {
  it("colors bipartite graph with 2 colors", () => {
    const colors = greedyColoring(4, [[0, 1], [0, 3], [2, 1], [2, 3]]);
    // Each edge must have different colors
    const valid = [[0, 1], [0, 3], [2, 1], [2, 3]].every(
      ([u, v]) => colors[u] !== colors[v]
    );
    assert.ok(valid);
    const numColors = new Set(colors).size;
    assert.equal(numColors, 2);
  });

  it("colors triangle with 3 colors", () => {
    const colors = greedyColoring(3, [[0, 1], [1, 2], [0, 2]]);
    const valid = [[0, 1], [1, 2], [0, 2]].every(([u, v]) => colors[u] !== colors[v]);
    assert.ok(valid);
    assert.equal(new Set(colors).size, 3);
  });

  it("handles disconnected graph", () => {
    const colors = greedyColoring(4, [[0, 1], [2, 3]]);
    const valid = [[0, 1], [2, 3]].every(([u, v]) => colors[u] !== colors[v]);
    assert.ok(valid);
  });
});

describe("chromaticNumber", () => {
  it("returns 1 for empty graph", () => {
    assert.equal(chromaticNumber(3, []), 1);
  });

  it("returns 2 for bipartite", () => {
    assert.equal(chromaticNumber(4, [[0, 1], [1, 2], [2, 3], [3, 0]]), 2);
  });

  it("returns 3 for triangle", () => {
    assert.equal(chromaticNumber(3, [[0, 1], [1, 2], [0, 2]]), 3);
  });
});
