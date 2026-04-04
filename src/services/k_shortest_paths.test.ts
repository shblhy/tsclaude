import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { kShortestPaths } from "./k_shortest_paths.js";

describe("kShortestPaths", () => {
  it("should find k shortest paths", () => {
    const graph = [
      [[1,1],[2,4]],  // node 0 -> (1,cost1),(2,cost4)
      [[2,2],[3,5]],  // node 1 -> (2,cost2),(3,cost5)
      [[3,1]],        // node 2 -> (3,cost1)
      []
    ];
    const paths = kShortestPaths(graph, 0, 3, 2);
    assert.equal(paths.length, 2);
    assert.equal(paths[0], 4); // 0->1->2->3 cost 1+2+1=4
    assert.ok(paths[1] >= 4);
  });

  it("should handle direct path", () => {
    const graph = [[[1,5]],[]];
    const paths = kShortestPaths(graph, 0, 1, 1);
    assert.equal(paths[0], 5);
  });

  it("should return fewer paths if not enough exist", () => {
    const graph = [[[1,3]],[]];
    const paths = kShortestPaths(graph, 0, 1, 5);
    assert.equal(paths.length, 1); // only one path exists
  });

  it("should handle disconnected target", () => {
    const graph = [[[1,1]],[],[]]; // node 2 unreachable
    const paths = kShortestPaths(graph, 0, 2, 3);
    assert.equal(paths.length, 0);
  });
});
