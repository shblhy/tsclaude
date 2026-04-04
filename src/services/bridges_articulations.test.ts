import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { findBridgesAndArticulations } from "./bridges_articulations.js";

describe("findBridgesAndArticulations", () => {
  it("finds bridge in simple path", () => {
    const result = findBridgesAndArticulations(3, [[0, 1], [1, 2]]);
    assert.deepEqual(result.bridges.sort((a, b) => a[0] - b[0] || a[1] - b[1]), [[0, 1], [1, 2]]);
    assert.deepEqual(result.articulationPoints.sort((a, b) => a - b), [1]);
  });

  it("finds no bridges in cycle", () => {
    const result = findBridgesAndArticulations(3, [[0, 1], [1, 2], [0, 2]]);
    assert.equal(result.bridges.length, 0);
    assert.equal(result.articulationPoints.length, 0);
  });

  it("finds bridges in graph with cycle and pendant", () => {
    // 0-1-2-0 cycle, plus 2-3
    const result = findBridgesAndArticulations(4, [[0, 1], [1, 2], [0, 2], [2, 3]]);
    assert.deepEqual(result.bridges, [[2, 3]]);
    assert.deepEqual(result.articulationPoints, [2]);
  });

  it("handles disconnected graph", () => {
    const result = findBridgesAndArticulations(4, [[0, 1], [2, 3]]);
    assert.equal(result.bridges.length, 2);
    assert.equal(result.articulationPoints.length, 0);
  });

  it("handles single node", () => {
    const result = findBridgesAndArticulations(1, []);
    assert.equal(result.bridges.length, 0);
    assert.equal(result.articulationPoints.length, 0);
  });
});
