import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { kruskalMST } from "./linkage_based_mst.js";

describe("kruskalMST", () => {
  it("should find MST in weighted graph", () => {
    const edges = [[0,1,4],[0,2,3],[1,2,1],[1,3,2],[2,3,4]];
    const result = kruskalMST(4, edges);
    assert.equal(result.weight, 6); // edges: 1-2(1), 1-3(2), 0-2(3)
  });

  it("should connect all nodes", () => {
    const edges = [[0,1,5],[1,2,3],[0,2,2]];
    const result = kruskalMST(3, edges);
    assert.equal(result.edges.length, 2);
    assert.equal(result.weight, 5); // 0-2(2) + 1-2(3)
  });

  it("should handle already MST", () => {
    // Path: 0-1-2 with weights
    const edges = [[0,1,1],[1,2,2]];
    const result = kruskalMST(3, edges);
    assert.equal(result.weight, 3);
  });

  it("should handle single edge", () => {
    const result = kruskalMST(2, [[0,1,7]]);
    assert.equal(result.weight, 7);
    assert.equal(result.edges.length, 1);
  });
});
