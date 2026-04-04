import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { MinCostMaxFlow } from "./min_cost_max_flow.js";

describe("MinCostMaxFlow", () => {
  it("simple path s->t", () => {
    // s=0, t=3, path 0->1->3 cap=2 cost=3, path 0->2->3 cap=3 cost=5
    const mcmf = new MinCostMaxFlow(4);
    mcmf.addEdge(0, 1, 2, 1);
    mcmf.addEdge(1, 3, 2, 2);
    mcmf.addEdge(0, 2, 3, 2);
    mcmf.addEdge(2, 3, 3, 3);
    const { flow, cost } = mcmf.minCostFlow(0, 3, Infinity);
    assert.equal(flow, 5);
    assert.equal(cost, 2 * (1 + 2) + 3 * (2 + 3)); // 6 + 15 = 21
  });

  it("limited flow", () => {
    const mcmf = new MinCostMaxFlow(4);
    mcmf.addEdge(0, 1, 10, 1);
    mcmf.addEdge(1, 3, 10, 1);
    mcmf.addEdge(0, 2, 10, 2);
    mcmf.addEdge(2, 3, 10, 2);
    const { flow, cost } = mcmf.minCostFlow(0, 3, 3);
    assert.equal(flow, 3);
    assert.equal(cost, 3 * 2); // cheapest path costs 2 per unit
  });

  it("zero flow when no path", () => {
    const mcmf = new MinCostMaxFlow(3);
    mcmf.addEdge(0, 1, 5, 1);
    // no edge to node 2
    const { flow, cost } = mcmf.minCostFlow(0, 2, Infinity);
    assert.equal(flow, 0);
    assert.equal(cost, 0);
  });

  it("single edge", () => {
    const mcmf = new MinCostMaxFlow(2);
    mcmf.addEdge(0, 1, 7, 3);
    const { flow, cost } = mcmf.minCostFlow(0, 1, Infinity);
    assert.equal(flow, 7);
    assert.equal(cost, 21);
  });

  it("parallel edges uses cheaper one first", () => {
    const mcmf = new MinCostMaxFlow(2);
    mcmf.addEdge(0, 1, 5, 10);
    mcmf.addEdge(0, 1, 5, 1);
    const { flow, cost } = mcmf.minCostFlow(0, 1, 6);
    assert.equal(flow, 6);
    // 5 units at cost 1, 1 unit at cost 10
    assert.equal(cost, 5 * 1 + 1 * 10);
  });
});
