import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { MinCostFlow } from "./min_cost_flow.js";

describe("MinCostFlow", () => {
  it("simple path with cost", () => {
    const mcf = new MinCostFlow(3);
    mcf.addEdge(0, 1, 2, 1); // cap=2, cost=1
    mcf.addEdge(1, 2, 2, 2); // cap=2, cost=2
    const [flow, cost] = mcf.minCostFlow(0, 2, 2);
    assert.equal(flow, 2);
    assert.equal(cost, 6); // 2 units * (1+2) = 6
  });

  it("two paths, chooses cheaper", () => {
    const mcf = new MinCostFlow(4);
    // Path 0->1->3: cost 3 per unit
    mcf.addEdge(0, 1, 1, 1);
    mcf.addEdge(1, 3, 1, 2);
    // Path 0->2->3: cost 5 per unit
    mcf.addEdge(0, 2, 1, 2);
    mcf.addEdge(2, 3, 1, 3);
    const [flow, cost] = mcf.minCostFlow(0, 3, 1);
    assert.equal(flow, 1);
    assert.equal(cost, 3); // should use cheaper path
  });

  it("flow limited by capacity", () => {
    const mcf = new MinCostFlow(2);
    mcf.addEdge(0, 1, 3, 1);
    const [flow, cost] = mcf.minCostFlow(0, 1, 10);
    assert.equal(flow, 3);
    assert.equal(cost, 3);
  });

  it("no path returns zero", () => {
    const mcf = new MinCostFlow(3);
    mcf.addEdge(0, 1, 1, 1);
    const [flow, cost] = mcf.minCostFlow(0, 2, 1);
    assert.equal(flow, 0);
    assert.equal(cost, 0);
  });
});
