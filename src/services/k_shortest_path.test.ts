import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { KShortestPaths } from "./k_shortest_path.js";

describe("KShortestPaths", () => {
  it("should find the shortest path in a simple graph", () => {
    const ksp = new KShortestPaths(4);
    ksp.addEdge(0, 1, 1);
    ksp.addEdge(1, 3, 1);
    ksp.addEdge(0, 2, 2);
    ksp.addEdge(2, 3, 2);
    const paths = ksp.findKShortest(0, 3, 2);
    assert.equal(paths[0].cost, 2);
    assert.equal(paths[1].cost, 4);
  });

  it("should return correct path nodes", () => {
    const ksp = new KShortestPaths(3);
    ksp.addEdge(0, 1, 1);
    ksp.addEdge(1, 2, 1);
    ksp.addEdge(0, 2, 3);
    const paths = ksp.findKShortest(0, 2, 2);
    assert.deepEqual(paths[0].path, [0, 1, 2]);
    assert.deepEqual(paths[1].path, [0, 2]);
  });

  it("should handle k larger than available paths", () => {
    const ksp = new KShortestPaths(3);
    ksp.addEdge(0, 1, 1);
    ksp.addEdge(1, 2, 1);
    const paths = ksp.findKShortest(0, 2, 5);
    assert.equal(paths.length, 1); // only one simple path
  });

  it("should work with more complex graph", () => {
    // Graph with multiple paths of varying costs
    const ksp = new KShortestPaths(5);
    ksp.addEdge(0, 1, 1);
    ksp.addEdge(0, 2, 2);
    ksp.addEdge(1, 3, 3);
    ksp.addEdge(2, 3, 1);
    ksp.addEdge(1, 4, 5);
    ksp.addEdge(3, 4, 1);
    const paths = ksp.findKShortest(0, 4, 3);
    // Path 1: 0->2->3->4 cost=4
    // Path 2: 0->1->3->4 cost=5
    // Path 3: 0->1->4 cost=6
    assert.equal(paths[0].cost, 4);
    assert.equal(paths[1].cost, 5);
    assert.equal(paths[2].cost, 6);
  });

  it("should return empty for unreachable target", () => {
    const ksp = new KShortestPaths(3);
    ksp.addEdge(0, 1, 1);
    const paths = ksp.findKShortest(0, 2, 3);
    assert.equal(paths.length, 0);
  });

  it("should handle k=1 as regular shortest path", () => {
    const ksp = new KShortestPaths(4);
    ksp.addEdge(0, 1, 2);
    ksp.addEdge(0, 2, 3);
    ksp.addEdge(1, 3, 1);
    ksp.addEdge(2, 3, 1);
    const paths = ksp.findKShortest(0, 3, 1);
    assert.equal(paths.length, 1);
    assert.equal(paths[0].cost, 3);
  });
});
