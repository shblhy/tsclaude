import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { DinicMaxFlow } from "./dinic_max_flow.js";

describe("DinicMaxFlow", () => {
  it("computes max flow in simple graph", () => {
    const g = new DinicMaxFlow(4);
    g.addEdge(0, 1, 3);
    g.addEdge(0, 2, 2);
    g.addEdge(1, 3, 2);
    g.addEdge(2, 3, 2);
    g.addEdge(1, 2, 5);
    assert.equal(g.maxFlow(0, 3), 4);
  });

  it("handles no path from source to sink", () => {
    const g = new DinicMaxFlow(3);
    g.addEdge(0, 1, 10);
    assert.equal(g.maxFlow(0, 2), 0);
  });

  it("handles single edge", () => {
    const g = new DinicMaxFlow(2);
    g.addEdge(0, 1, 7);
    assert.equal(g.maxFlow(0, 1), 7);
  });

  it("handles bottleneck path", () => {
    const g = new DinicMaxFlow(4);
    g.addEdge(0, 1, 10);
    g.addEdge(1, 2, 5);
    g.addEdge(2, 3, 10);
    assert.equal(g.maxFlow(0, 3), 5);
  });

  it("handles parallel edges", () => {
    const g = new DinicMaxFlow(2);
    g.addEdge(0, 1, 3);
    g.addEdge(0, 1, 4);
    assert.equal(g.maxFlow(0, 1), 7);
  });
});
