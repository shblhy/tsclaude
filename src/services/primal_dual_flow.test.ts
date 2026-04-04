import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { PrimalDualFlow } from "./primal_dual_flow.js";

describe("PrimalDualFlow", () => {
  it("finds min cost flow in simple graph", () => {
    const g = new PrimalDualFlow(4);
    g.addEdge(0, 1, 3, 1);
    g.addEdge(0, 2, 3, 4);
    g.addEdge(1, 3, 3, 2);
    g.addEdge(2, 3, 3, 1);
    const { flow, cost } = g.solve(0, 3, 4);
    assert.equal(flow, 4);
    // Cheapest: 0->1->3 (cost 3) for 3 units = 9; 0->2->3 (cost 5) for 1 unit = 5; total = 14
    assert.equal(cost, 14);
  });

  it("handles zero flow", () => {
    const g = new PrimalDualFlow(2);
    g.addEdge(0, 1, 10, 5);
    const { flow, cost } = g.solve(0, 1, 0);
    assert.equal(flow, 0);
    assert.equal(cost, 0);
  });

  it("saturates capacity", () => {
    const g = new PrimalDualFlow(2);
    g.addEdge(0, 1, 5, 2);
    const { flow, cost } = g.solve(0, 1, 100);
    assert.equal(flow, 5);
    assert.equal(cost, 10);
  });

  it("uses cheapest parallel edge first", () => {
    const g = new PrimalDualFlow(2);
    g.addEdge(0, 1, 3, 1);  // cheap
    g.addEdge(0, 1, 3, 5);  // expensive
    const { flow, cost } = g.solve(0, 1, 4);
    assert.equal(flow, 4);
    assert.equal(cost, 3 + 5); // 3 * 1 + 1 * 5 = 8
  });

  it("returns zero for disconnected graph", () => {
    const g = new PrimalDualFlow(3);
    g.addEdge(0, 1, 5, 1);
    // No path from 0 to 2
    const { flow } = g.solve(0, 2, 3);
    assert.equal(flow, 0);
  });
});
