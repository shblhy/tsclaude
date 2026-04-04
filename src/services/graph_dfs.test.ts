import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { dfs, hasCycle } from "./graph_dfs.ts";

describe("graphDFS", () => {
  it("should traverse graph in DFS order", () => {
    const adj = new Map([[0,[1,2]],[1,[3]],[2,[]],[3,[]]]);
    const result = dfs(adj, 0);
    assert.strictEqual(result[0], 0);
    assert.ok(result.includes(1) && result.includes(2) && result.includes(3));
  });

  it("should detect cycle in directed graph", () => {
    const cyclic = new Map([[0,[1]],[1,[2]],[2,[0]]]);
    assert.strictEqual(hasCycle(cyclic, 3), true);
  });

  it("should return false for acyclic graph", () => {
    const acyclic = new Map([[0,[1,2]],[1,[3]],[2,[3]],[3,[]]]);
    assert.strictEqual(hasCycle(acyclic, 4), false);
  });
});
