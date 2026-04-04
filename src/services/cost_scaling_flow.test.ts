import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { CostScalingFlow } from "./cost_scaling_flow.js";

describe("CostScalingFlow", () => {
  it("routes flow through cheapest path", () => {
    const g = new CostScalingFlow(4);
    g.addEdge(0, 1, 10, 2);
    g.addEdge(0, 2, 10, 5);
    g.addEdge(1, 3, 10, 1);
    g.addEdge(2, 3, 10, 1);
    const { flow, cost } = g.minCostFlow(0, 3, 5);
    assert.equal(flow, 5);
    assert.equal(cost, 15); // 5*(2+1)=15, cheaper than 5*(5+1)=30
  });

  it("handles zero demand", () => {
    const g = new CostScalingFlow(2);
    g.addEdge(0, 1, 10, 3);
    const { flow, cost } = g.minCostFlow(0, 1, 0);
    assert.equal(flow, 0);
    assert.equal(cost, 0);
  });

  it("saturates capacity", () => {
    const g = new CostScalingFlow(2);
    g.addEdge(0, 1, 3, 2);
    const { flow, cost } = g.minCostFlow(0, 1, 10);
    assert.equal(flow, 3);
    assert.equal(cost, 6);
  });

  it("splits flow across parallel edges", () => {
    const g = new CostScalingFlow(2);
    g.addEdge(0, 1, 3, 1);
    g.addEdge(0, 1, 3, 2);
    const { flow, cost } = g.minCostFlow(0, 1, 5);
    assert.equal(flow, 5);
    assert.equal(cost, 3 * 1 + 2 * 2); // 3 cheap + 2 expensive
  });

  it("handles graph with no path", () => {
    const g = new CostScalingFlow(3);
    g.addEdge(0, 1, 10, 1);
    // No edge from 1 to 2
    const { flow } = g.minCostFlow(0, 2, 5);
    assert.equal(flow, 0);
  });
});
