import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { findBridges } from "./bridge_finding.js";

describe("findBridges", () => {
  it("should find bridge in simple graph", () => {
    // 0-1-2-3, edge (1,2) is bridge
    const bridges = findBridges(4, [[0,1],[1,2],[2,3]]);
    assert.equal(bridges.length, 3);
  });

  it("should not find bridge in cycle", () => {
    const bridges = findBridges(3, [[0,1],[1,2],[2,0]]);
    assert.equal(bridges.length, 0);
  });

  it("should find multiple bridges", () => {
    // star graph with center 0
    const bridges = findBridges(4, [[0,1],[0,2],[0,3]]);
    assert.equal(bridges.length, 3);
  });

  it("should handle disconnected components", () => {
    // two components: 0-1 and 2-3 (both are bridges)
    const bridges = findBridges(4, [[0,1],[2,3]]);
    assert.equal(bridges.length, 2);
  });
});
