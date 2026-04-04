import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { bellmanFord } from "./bellman_ford.ts";

describe("bellmanFord", () => {
  it("should find shortest paths with negative edges", () => {
    const edges: [number,number,number][] = [[0,1,4],[0,2,5],[1,3,3],[2,1,-4],[3,2,4]];
    const dist = bellmanFord(4, edges, 0);
    assert.strictEqual(dist[1], 1);
  });

  it("should detect negative cycle", () => {
    const edges: [number,number,number][] = [[0,1,1],[1,2,-1],[2,0,-1]];
    assert.throws(() => bellmanFord(3, edges, 0));
  });
});
