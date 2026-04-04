import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { bfs } from "./graph_bfs.ts";

describe("graphBFS", () => {
  it("should traverse graph in BFS order", () => {
    const adj = new Map([[0,[1,2]],[1,[3]],[2,[3]],[3,[]]]);
    const result = bfs(adj, 0);
    assert.strictEqual(result[0], 0);
    assert.ok(result.indexOf(1) < result.indexOf(3));
    assert.ok(result.indexOf(2) < result.indexOf(3));
  });

  it("should find shortest path length", () => {
    const adj = new Map([[0,[1,2]],[1,[3]],[2,[3]],[3,[]]]);
    const dist = bfs(adj, 0, true);
    assert.strictEqual(dist[3], 2);
  });
});
