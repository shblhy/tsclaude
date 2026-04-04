import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { IntervalGraph } from "./interval_graph.js";

describe("IntervalGraph", () => {
  it("builds graph from intervals", () => {
    const ig = new IntervalGraph([[1, 5], [3, 7], [6, 10]]);
    // [1,5] and [3,7] overlap, [3,7] and [6,10] overlap
    assert.ok(ig.hasEdge(0, 1));
    assert.ok(ig.hasEdge(1, 2));
    assert.ok(!ig.hasEdge(0, 2));
  });

  it("finds maximum independent set (non-overlapping intervals)", () => {
    const ig = new IntervalGraph([[1, 3], [2, 5], [4, 7], [6, 9]]);
    const mis = ig.maximumIndependentSet();
    // [1,3] and [4,7] don't overlap, [4,7] and is optimal
    assert.ok(mis.length >= 2);
  });

  it("finds chromatic number (min colors to color graph)", () => {
    const ig = new IntervalGraph([[1, 5], [2, 6], [3, 7]]);
    // All three overlap -> need 3 colors
    assert.equal(ig.chromaticNumber(), 3);
  });

  it("detects clique (all mutually overlapping)", () => {
    const ig = new IntervalGraph([[1, 10], [2, 8], [3, 6]]);
    const clique = ig.maximumClique();
    assert.equal(clique.length, 3);
  });

  it("handles non-overlapping intervals", () => {
    const ig = new IntervalGraph([[1, 2], [3, 4], [5, 6]]);
    assert.ok(!ig.hasEdge(0, 1));
    assert.ok(!ig.hasEdge(1, 2));
    assert.equal(ig.chromaticNumber(), 1);
  });

  it("handles single interval", () => {
    const ig = new IntervalGraph([[1, 5]]);
    assert.equal(ig.chromaticNumber(), 1);
    assert.equal(ig.maximumClique().length, 1);
  });

  it("handles touching intervals (endpoints equal)", () => {
    const ig = new IntervalGraph([[1, 3], [3, 5]]);
    // Touching at single point - depends on definition (closed intervals overlap)
    // [1,3] and [3,5] share point 3
    assert.ok(ig.hasEdge(0, 1));
  });

  it("gets adjacency list", () => {
    const ig = new IntervalGraph([[1, 5], [3, 7], [8, 10]]);
    const adj = ig.adjacencyList();
    assert.deepEqual(adj[0], [1]);
    assert.deepEqual(adj[1], [0]);
    assert.deepEqual(adj[2], []);
  });
});
