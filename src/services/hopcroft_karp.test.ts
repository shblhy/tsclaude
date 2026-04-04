import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { HopcroftKarp } from "./hopcroft_karp.js";

describe("HopcroftKarp", () => {
  it("finds maximum matching in simple bipartite graph", () => {
    // Left: 0,1,2 | Right: 0,1,2
    // Edges: 0-0, 0-1, 1-1, 2-2
    const hk = new HopcroftKarp(3, 3);
    hk.addEdge(0, 0);
    hk.addEdge(0, 1);
    hk.addEdge(1, 1);
    hk.addEdge(2, 2);
    assert.equal(hk.maxMatching(), 3);
  });

  it("handles empty graph", () => {
    const hk = new HopcroftKarp(3, 3);
    assert.equal(hk.maxMatching(), 0);
  });

  it("handles complete bipartite graph K(2,3)", () => {
    const hk = new HopcroftKarp(2, 3);
    for (let i = 0; i < 2; i++) {
      for (let j = 0; j < 3; j++) {
        hk.addEdge(i, j);
      }
    }
    assert.equal(hk.maxMatching(), 2);
  });

  it("handles star graph", () => {
    // All left nodes connect to single right node
    const hk = new HopcroftKarp(3, 1);
    hk.addEdge(0, 0);
    hk.addEdge(1, 0);
    hk.addEdge(2, 0);
    assert.equal(hk.maxMatching(), 1);
  });

  it("returns matching pairs", () => {
    const hk = new HopcroftKarp(2, 2);
    hk.addEdge(0, 0);
    hk.addEdge(1, 1);
    hk.maxMatching();
    const matching = hk.getMatching();
    assert.equal(matching.get(0), 0);
    assert.equal(matching.get(1), 1);
  });

  it("handles disconnected left nodes", () => {
    const hk = new HopcroftKarp(3, 2);
    hk.addEdge(0, 0);
    hk.addEdge(1, 1);
    // Node 2 has no edges
    assert.equal(hk.maxMatching(), 2);
  });

  it("solves assignment problem style", () => {
    // 4x4 bipartite with some missing edges
    const hk = new HopcroftKarp(4, 4);
    hk.addEdge(0, 0); hk.addEdge(0, 1);
    hk.addEdge(1, 0); hk.addEdge(1, 2);
    hk.addEdge(2, 1); hk.addEdge(2, 3);
    hk.addEdge(3, 2); hk.addEdge(3, 3);
    assert.equal(hk.maxMatching(), 4);
  });

  it("handles single edge", () => {
    const hk = new HopcroftKarp(1, 1);
    hk.addEdge(0, 0);
    assert.equal(hk.maxMatching(), 1);
  });
});
