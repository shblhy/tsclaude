import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { NetworkSimplexFlow } from "./network_simplex_flow.js";

describe("NetworkSimplexFlow", () => {
  it("solves simple min cost flow", () => {
    // Graph: source(0) -> a(1) -> sink(2)
    //        source(0) -> b(3) -> sink(2)
    const ns = new NetworkSimplexFlow(4);
    ns.addEdge(0, 1, 10, 2); // cap=10, cost=2
    ns.addEdge(0, 3, 10, 3); // cap=10, cost=3
    ns.addEdge(1, 2, 5, 1);  // cap=5, cost=1
    ns.addEdge(3, 2, 5, 2);  // cap=5, cost=2
    const { flow, cost } = ns.minCostFlow(0, 2, 8);
    assert.equal(flow, 8);
    // min cost: 5 units via 0->1->2 (cost 3 each) + 3 via 0->3->2 (cost 5 each) = 15+15=30
    // Actually: 5*(2+1) + 3*(3+2) = 15+15 = 30
    assert.equal(cost, 30);
  });

  it("handles zero flow request", () => {
    const ns = new NetworkSimplexFlow(2);
    ns.addEdge(0, 1, 10, 5);
    const { flow, cost } = ns.minCostFlow(0, 1, 0);
    assert.equal(flow, 0);
    assert.equal(cost, 0);
  });

  it("respects capacity constraints", () => {
    const ns = new NetworkSimplexFlow(2);
    ns.addEdge(0, 1, 3, 1);
    const { flow, cost } = ns.minCostFlow(0, 1, 10);
    assert.equal(flow, 3); // max flow limited by capacity
    assert.equal(cost, 3);
  });

  it("chooses cheapest path first", () => {
    const ns = new NetworkSimplexFlow(2);
    ns.addEdge(0, 1, 5, 1); // cheaper
    ns.addEdge(0, 1, 5, 3); // expensive
    const { flow, cost } = ns.minCostFlow(0, 1, 5);
    assert.equal(flow, 5);
    assert.equal(cost, 5); // should use cheap path
  });

  it("handles multi-path routing", () => {
    const ns = new NetworkSimplexFlow(3);
    ns.addEdge(0, 1, 4, 1);
    ns.addEdge(0, 2, 4, 2);
    ns.addEdge(1, 2, 0, 0); // no edge between 1 and 2
    const { flow: f1 } = ns.minCostFlow(0, 1, 3);
    assert.equal(f1, 3);
  });
});
