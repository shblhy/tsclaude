import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { GomoryHuTree } from "./gomory_hu_tree.js";

describe("GomoryHuTree", () => {
  it("builds tree for 4-node graph and queries min cuts", () => {
    // Complete graph K4 with capacity 1 on each edge
    const g = new GomoryHuTree(4);
    g.addEdge(0, 1, 1);
    g.addEdge(0, 2, 1);
    g.addEdge(0, 3, 1);
    g.addEdge(1, 2, 1);
    g.addEdge(1, 3, 1);
    g.addEdge(2, 3, 1);
    g.build();
    // In K4 with unit edges, min cut between any two nodes = 3
    assert.equal(g.minCut(0, 1), 3);
    assert.equal(g.minCut(0, 2), 3);
  });

  it("handles path graph", () => {
    // 0 --(1)-- 1 --(2)-- 2
    const g = new GomoryHuTree(3);
    g.addEdge(0, 1, 1);
    g.addEdge(1, 2, 2);
    g.build();
    assert.equal(g.minCut(0, 2), 1);
    assert.equal(g.minCut(0, 1), 1);
    assert.equal(g.minCut(1, 2), 2);
  });

  it("handles two-node graph", () => {
    const g = new GomoryHuTree(2);
    g.addEdge(0, 1, 5);
    g.build();
    assert.equal(g.minCut(0, 1), 5);
  });
});
