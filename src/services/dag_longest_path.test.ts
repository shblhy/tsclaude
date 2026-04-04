import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { dagLongestPath } from "./dag_longest_path.js";

describe("dagLongestPath", () => {
  it("should find longest path in simple DAG", () => {
    // path: 0->1->3->4 = 3 edges
    const edges = [[0,1],[0,2],[1,3],[2,3],[3,4]];
    const result = dagLongestPath(5, edges);
    assert.equal(result.length, 3);
  });

  it("should find longest path with weights", () => {
    const edges = [[0,1,2],[0,2,5],[1,3,1],[2,3,1]];
    const result = dagLongestPath(4, edges);
    assert.equal(result.length, 6);
  });

  it("should return path nodes", () => {
    const edges = [[0,1],[1,2]];
    const result = dagLongestPath(3, edges);
    assert.deepEqual(result.path, [0, 1, 2]);
  });

  it("should handle single node", () => {
    const result = dagLongestPath(1, []);
    assert.equal(result.length, 0);
  });
});
