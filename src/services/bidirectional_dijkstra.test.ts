import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { BidirectionalDijkstra } from "./bidirectional_dijkstra.js";

describe("BidirectionalDijkstra", () => {
  it("finds shortest path in simple graph", () => {
    const g = new BidirectionalDijkstra(5);
    g.addEdge(0, 1, 2);
    g.addEdge(1, 2, 3);
    g.addEdge(0, 3, 1);
    g.addEdge(3, 4, 4);
    g.addEdge(4, 2, 1);
    const dist = g.shortestPath(0, 2);
    assert.equal(dist, 5); // 0->1->2 = 5
  });

  it("returns 0 when source equals target", () => {
    const g = new BidirectionalDijkstra(3);
    g.addEdge(0, 1, 5);
    assert.equal(g.shortestPath(0, 0), 0);
  });

  it("returns Infinity when no path", () => {
    const g = new BidirectionalDijkstra(3);
    g.addEdge(0, 1, 1);
    assert.equal(g.shortestPath(0, 2), Infinity);
  });

  it("handles longer path correctly", () => {
    const g = new BidirectionalDijkstra(6);
    g.addEdge(0, 1, 7);
    g.addEdge(0, 2, 9);
    g.addEdge(0, 5, 14);
    g.addEdge(1, 2, 10);
    g.addEdge(1, 3, 15);
    g.addEdge(2, 3, 11);
    g.addEdge(2, 5, 2);
    g.addEdge(3, 4, 6);
    g.addEdge(4, 5, 9);
    // Dijkstra known: 0->5 = 11 (0->2->5)
    assert.equal(g.shortestPath(0, 5), 11);
  });

  it("undirected graph with symmetric edges", () => {
    const g = new BidirectionalDijkstra(4);
    g.addEdge(0, 1, 1);
    g.addEdge(1, 0, 1);
    g.addEdge(1, 2, 2);
    g.addEdge(2, 1, 2);
    g.addEdge(2, 3, 3);
    g.addEdge(3, 2, 3);
    assert.equal(g.shortestPath(0, 3), 6);
  });
});
