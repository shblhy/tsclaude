import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { bidirectionalBFS } from "./bidirectional_bfs.js";

describe("BidirectionalBFS", () => {
  it("finds path in simple linear graph", () => {
    // 0 - 1 - 2 - 3 - 4
    const adj: number[][] = [[1], [0, 2], [1, 3], [2, 4], [3]];
    const result = bidirectionalBFS(0, 4, (n) => adj[n]);
    assert.ok(result !== null);
    assert.equal(result!.length, 5);
    assert.equal(result![0], 0);
    assert.equal(result![result!.length - 1], 4);
  });

  it("returns single node path when start equals goal", () => {
    const adj: number[][] = [[1], [0, 2], [1]];
    const result = bidirectionalBFS(1, 1, (n) => adj[n]);
    assert.ok(result !== null);
    assert.deepEqual(result, [1]);
  });

  it("returns null when no path exists", () => {
    // disconnected graph
    const adj: number[][] = [[1], [0], [3], [2]];
    const result = bidirectionalBFS(0, 3, (n) => adj[n]);
    assert.equal(result, null);
  });

  it("finds shortest path in grid-like graph", () => {
    // 4-node diamond: 0->1, 0->2, 1->3, 2->3
    const adj: number[][] = [[1, 2], [0, 3], [0, 3], [1, 2]];
    const result = bidirectionalBFS(0, 3, (n) => adj[n]);
    assert.ok(result !== null);
    assert.equal(result!.length, 3); // shortest: 0->1->3 or 0->2->3
  });

  it("handles direct neighbor", () => {
    const adj: number[][] = [[1, 2], [0, 3], [0, 3], [1, 2]];
    const result = bidirectionalBFS(0, 1, (n) => adj[n]);
    assert.ok(result !== null);
    assert.equal(result!.length, 2);
  });
});
