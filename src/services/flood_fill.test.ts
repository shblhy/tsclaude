import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { floodFill, floodFillBFS } from "./flood_fill.js";

describe("FloodFill", () => {
  it("fills connected region from source", () => {
    const image = [
      [1, 1, 1],
      [1, 1, 0],
      [1, 0, 0],
    ];
    const result = floodFill(image, 1, 1, 2);
    assert.deepEqual(result, [
      [2, 2, 2],
      [2, 2, 0],
      [2, 0, 0],
    ]);
  });

  it("handles single cell", () => {
    const image = [[1]];
    assert.deepEqual(floodFill(image, 0, 0, 5), [[5]]);
  });

  it("does nothing if source color equals new color", () => {
    const image = [[1, 1], [1, 1]];
    const result = floodFill(image, 0, 0, 1);
    assert.deepEqual(result, [[1, 1], [1, 1]]);
  });

  it("fills only 4-connected region, not diagonal", () => {
    const image = [
      [1, 0, 1],
      [0, 1, 0],
      [1, 0, 1],
    ];
    const result = floodFill(image, 0, 0, 9);
    // Only top-left connected via 4-connectivity
    assert.equal(result[0][0], 9);
    assert.equal(result[1][1], 1); // not connected
  });

  it("BFS version matches DFS version", () => {
    const image = [
      [1, 1, 0, 1],
      [1, 1, 0, 1],
      [0, 0, 1, 0],
      [1, 1, 1, 1],
    ];
    const r1 = floodFill(JSON.parse(JSON.stringify(image)), 0, 0, 3);
    const r2 = floodFillBFS(JSON.parse(JSON.stringify(image)), 0, 0, 3);
    assert.deepEqual(r1, r2);
  });
});
