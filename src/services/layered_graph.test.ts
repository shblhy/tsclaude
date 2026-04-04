import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { LayeredGraph } from "./layered_graph.js";

describe("LayeredGraph", () => {
  it("should find shortest path in layered graph", () => {
    const lg = new LayeredGraph(3, 3); // 3 nodes, 3 layers (0,1,2)
    // fromLayer=0, fromNode=0 -> toLayer=1, toNode=1, cost=2
    lg.addEdge(0, 0, 1, 1, 2);
    // fromLayer=1, fromNode=1 -> toLayer=2, toNode=2, cost=3
    lg.addEdge(1, 1, 2, 2, 3);
    const dist = lg.shortestPath(0, 0, 2, 2);
    assert.equal(dist, 5);
  });

  it("should handle direct single-layer path", () => {
    const lg = new LayeredGraph(3, 2);
    lg.addEdge(0, 0, 1, 1, 4);
    lg.addEdge(0, 1, 1, 2, 5);
    const dist1 = lg.shortestPath(0, 0, 1, 1);
    assert.equal(dist1, 4);
  });

  it("should return infinity for unreachable", () => {
    const lg = new LayeredGraph(3, 2);
    const dist = lg.shortestPath(0, 0, 1, 2);
    assert.equal(dist, Infinity);
  });

  it("should find minimum cost path", () => {
    const lg = new LayeredGraph(2, 2);
    lg.addEdge(0, 0, 1, 0, 1);
    lg.addEdge(0, 0, 1, 1, 3);
    lg.addEdge(0, 1, 1, 0, 2);
    const dist = lg.shortestPath(0, 0, 1, 0);
    assert.equal(dist, 1); // direct 0->0 cost 1
  });
});
