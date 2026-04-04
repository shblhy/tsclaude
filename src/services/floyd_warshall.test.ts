import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { floydWarshall } from "./floyd_warshall.ts";

describe("floydWarshall", () => {
  it("should find all-pairs shortest paths", () => {
    const INF = Infinity;
    const graph = [[0,3,INF,7],[8,0,2,INF],[5,INF,0,1],[2,INF,INF,0]];
    const dist = floydWarshall(graph);
    assert.strictEqual(dist[0][2], 5);
    assert.strictEqual(dist[0][3], 6);
  });
});
