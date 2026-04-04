import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { dijkstra } from "./dijkstra.ts";

describe("dijkstra", () => {
  it("should find shortest paths", () => {
    const graph = new Map([
      [0, [[1, 4], [2, 1]]],
      [1, [[3, 1]]],
      [2, [[1, 2], [3, 5]]],
      [3, []]
    ] as [number, [number,number][]][]);
    const dist = dijkstra(4, graph, 0);
    assert.strictEqual(dist[3], 4);
    assert.strictEqual(dist[1], 3);
  });

  it("should return Infinity for unreachable nodes", () => {
    const graph = new Map([[0, []], [1, []]]);
    const dist = dijkstra(2, graph, 0);
    assert.strictEqual(dist[1], Infinity);
  });
});
