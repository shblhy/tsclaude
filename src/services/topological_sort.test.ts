import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { topologicalSort } from "./topological_sort.ts";

describe("topologicalSort", () => {
  it("should sort DAG correctly", () => {
    const edges = [[0,1],[0,2],[1,3],[2,3]] as [number,number][];
    const result = topologicalSort(4, edges);
    assert.ok(result.indexOf(0) < result.indexOf(1));
    assert.ok(result.indexOf(1) < result.indexOf(3));
  });

  it("should detect cycle", () => {
    const edges = [[0,1],[1,2],[2,0]] as [number,number][];
    assert.throws(() => topologicalSort(3, edges));
  });

  it("should handle empty graph", () => {
    const result = topologicalSort(3, []);
    assert.strictEqual(result.length, 3);
  });
});
