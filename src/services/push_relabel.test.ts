import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { PushRelabelMaxFlow } from "./push_relabel.js";

describe("PushRelabelMaxFlow", () => {
  it("computes max flow in simple graph", () => {
    const g = new PushRelabelMaxFlow(4);
    g.addEdge(0, 1, 3);
    g.addEdge(0, 2, 2);
    g.addEdge(1, 3, 2);
    g.addEdge(2, 3, 2);
    g.addEdge(1, 2, 5);
    assert.equal(g.maxFlow(0, 3), 4);
  });

  it("handles no path", () => {
    const g = new PushRelabelMaxFlow(3);
    g.addEdge(0, 1, 10);
    assert.equal(g.maxFlow(0, 2), 0);
  });

  it("handles single edge", () => {
    const g = new PushRelabelMaxFlow(2);
    g.addEdge(0, 1, 5);
    assert.equal(g.maxFlow(0, 1), 5);
  });

  it("handles bottleneck", () => {
    const g = new PushRelabelMaxFlow(4);
    g.addEdge(0, 1, 10);
    g.addEdge(1, 2, 3);
    g.addEdge(2, 3, 10);
    assert.equal(g.maxFlow(0, 3), 3);
  });
});
