import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { MinCostFlowEK } from "./min_cost_flow_ek.js";

describe("MinCostFlowEK", () => {
  it("should compute min cost max flow on simple graph", () => {
    // Graph: 0 -> 1 (cap=2, cost=1), 0 -> 2 (cap=2, cost=2)
    //        1 -> 3 (cap=2, cost=1), 2 -> 3 (cap=2, cost=1)
    const mcf = new MinCostFlowEK(4);
    mcf.addEdge(0, 1, 2, 1);
    mcf.addEdge(0, 2, 2, 2);
    mcf.addEdge(1, 3, 2, 1);
    mcf.addEdge(2, 3, 2, 1);
    const { flow, cost } = mcf.minCostFlow(0, 3, Infinity);
    assert.equal(flow, 4);
    // path 0->1->3: cost 2 per unit, path 0->2->3: cost 3 per unit
    // 2 units via 0->1->3: total cost 4, 2 units via 0->2->3: total cost 6
    assert.equal(cost, 10);
  });

  it("should find min cost for limited flow", () => {
    const mcf = new MinCostFlowEK(4);
    mcf.addEdge(0, 1, 3, 1);
    mcf.addEdge(0, 2, 3, 2);
    mcf.addEdge(1, 3, 3, 1);
    mcf.addEdge(2, 3, 3, 1);
    // Request only 2 units -> should use cheapest path 0->1->3 (cost 2 per unit)
    const { flow, cost } = mcf.minCostFlow(0, 3, 2);
    assert.equal(flow, 2);
    assert.equal(cost, 4); // 2 units * (1+1) = 4
  });

  it("should handle no path case", () => {
    const mcf = new MinCostFlowEK(3);
    mcf.addEdge(0, 1, 5, 1);
    // No edge from 1 or 0 to 2
    const { flow, cost } = mcf.minCostFlow(0, 2, 10);
    assert.equal(flow, 0);
    assert.equal(cost, 0);
  });

  it("should handle single edge", () => {
    const mcf = new MinCostFlowEK(2);
    mcf.addEdge(0, 1, 5, 3);
    const { flow, cost } = mcf.minCostFlow(0, 1, 3);
    assert.equal(flow, 3);
    assert.equal(cost, 9);
  });

  it("should use cheapest path first when multiple paths available", () => {
    // Two parallel paths from 0 to 2
    const mcf = new MinCostFlowEK(4);
    mcf.addEdge(0, 1, 2, 1); // cheap
    mcf.addEdge(1, 3, 2, 1); // cheap
    mcf.addEdge(0, 2, 2, 5); // expensive
    mcf.addEdge(2, 3, 2, 5); // expensive
    const { flow, cost } = mcf.minCostFlow(0, 3, 2);
    assert.equal(flow, 2);
    assert.equal(cost, 4); // uses cheap path: 2*(1+1) = 4
  });
});
